Presigned URLs are the standard way to upload from a browser to S3. Your server signs a short-lived URL, the browser sends the file straight to the bucket, and your AWS keys never leave the server.

That part is easy to get right. The rest is easy to miss: a presigned URL keeps the file off your server, but it does not decide what the file may be, where it lands, or whether it arrived. Here is the endpoint many tutorials start from:

**`app/api/upload/route.ts`**

```ts
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({ region: process.env.S3_REGION });

export async function POST(request: Request) {
  const { fileName, contentType } = await request.json();

  const url = await getSignedUrl(
    s3,
    new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: `uploads/${fileName}`,
      ContentType: contentType,
    }),
    { expiresIn: 3600 },
  );

  return Response.json({ url });
}
```

The browser PUTs the file to `url`, then posts the key to a second endpoint that saves it in the database. Five things go wrong. Each section shows the hole, a fix with the plain AWS SDK, and how [dimah-s3](https://s3.dimah.dev/docs) handles it.

## 1. Letting the browser choose the key

`` Key: `uploads/${fileName}` `` puts the client in charge of where the file lands. Two users who upload `avatar.png` overwrite each other. A user who knows the name of someone else's file can replace it with their own bytes, and every page that shows that key now serves their file.

**The fix:** the server picks the key. Put the owner and a random id in it, and keep the user's file name, cleaned, as the last segment:

```ts
const name = fileName.replace(/[^\w.-]/g, "_").slice(-100);
const key = `uploads/${session.userId}/${crypto.randomUUID()}/${name}`;
```

Any key the client sends back later, for a download or a delete, gets the same suspicion: check that it is under a prefix this user may touch.

**In dimah-s3:** the client names a route, never a key. The server generates `{route}/{uuid}/{name}`, or the key your `upload.object` hook returns. Download and delete reject any key outside the route's prefix with `KEY_INVALID`.

## 2. Leaving the size and type unsigned

The URL above has no size limit. The command sets no `ContentLength`, so S3 accepts whatever body arrives with that URL, up to 5 GB in a single PUT. Your 2 MB limit lives in the frontend, and anyone with the URL and `curl` can skip it.

The type looks handled, and it isn't. `ContentType` is in the command, but the AWS presigner never signs the `content-type` header unless you ask: it puts the header on its unsignable list. Sign the command above and read the URL. It says `X-Amz-SignedHeaders=host`. The browser can send `text/html` for an "image", and S3 stores the type it was sent.

**The fix:** check the declared size and type on the server, then sign both:

```ts
const maxSize = 2 * 1024 * 1024;
const types = new Set(["image/png", "image/jpeg", "image/webp"]);

if (size > maxSize || !types.has(contentType)) {
  return Response.json({ error: "File not allowed" }, { status: 400 });
}

const url = await getSignedUrl(
  s3,
  new PutObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    ContentType: contentType,
    ContentLength: size,
  }),
  {
    expiresIn: 600,
    signableHeaders: new Set(["content-type", "content-length"]),
  },
);
```

Now the URL signs `content-length;content-type;host`, and S3 rejects a body of another length or another type with a signature error. The browser sets `Content-Length` itself, and must send `Content-Type` exactly as signed. For an HTML form upload, use a presigned POST with a `content-length-range` condition instead.

The expiry dropped to 10 minutes, too. Whoever holds the URL can use it until it expires.

**In dimah-s3:** a route declares `fileTypes` and `maxFileSize`. Presign checks the declared file against them, then signs the exact size, the type, and every other header into the PUT, or pins them in the policy of a POST. After signing a PUT, the server reads the URL's signed headers back and throws if the SDK dropped one.

## 3. Trusting the browser's "done"

After the PUT, the browser calls `/api/upload/complete` with the key, and the server writes a row. Nothing checks that the file reached S3. A failed upload leaves a row that points at nothing, and the size in the row is whatever the browser reported, so a quota built on it counts what the user claims.

**The fix:** ask S3 before you save anything. `HeadObject` costs one request and returns what S3 actually stored:

```ts
import { HeadObjectCommand } from "@aws-sdk/client-s3";

const head = await s3.send(
  new HeadObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }),
);

if (
  head.ContentLength !== expected.size ||
  head.ContentType !== expected.type
) {
  // Delete the object and refuse.
}

await db.file.create({
  data: { key, size: head.ContentLength, type: head.ContentType, userId },
});
```

Save the size and type from S3, never the ones from the request. That raises the next question: where does `expected` come from?

**In dimah-s3:** confirm reads the object with `HeadObject` and checks it against the declared file and the route limits. Only then does `onConfirmed` run, with `object.size` and `object.type` from S3. A file that fails is deleted, and the object must carry this upload's marker, so a confirm cannot claim a file another upload wrote.

## 4. Letting the confirm forget the presign

The complete endpoint takes the key, and the expected size and type, from the request body. So the checks in mistake 3 compare S3 with numbers the client chose. A user can presign one file and confirm another, attach a key they found somewhere to their account, or confirm the same upload twice to count it twice.

**The fix:** carry what the server decided at presign through to confirm, in a form the client cannot change. Either store a pending row at presign and look it up at confirm, or sign a ticket and need no table:

**`lib/upload-ticket.ts`**

```ts
import { createHmac, timingSafeEqual } from "node:crypto";

type Ticket = {
  key: string;
  size: number;
  type: string;
  userId: string;
  exp: number;
};

const secret = process.env.UPLOAD_TICKET_SECRET!;
const mac = (payload: string) =>
  createHmac("sha256", secret).update(payload).digest("base64url");

export function signTicket(ticket: Ticket) {
  const payload = Buffer.from(JSON.stringify(ticket)).toString("base64url");
  return `${payload}.${mac(payload)}`;
}

export function readTicket(value: string): Ticket | null {
  const [payload = "", signature = ""] = value.split(".");
  const expected = Buffer.from(mac(payload));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null;
  }
  const ticket = JSON.parse(
    Buffer.from(payload, "base64url").toString(),
  ) as Ticket;
  return ticket.exp > Date.now() ? ticket : null;
}
```

Presign returns `signTicket({ key, size, type, userId, exp })` next to the URL. Complete takes only the ticket, rejects it unless `ticket.userId` is the signed-in user, and runs the `HeadObject` check against `ticket.size` and `ticket.type`. To stop a double count, make the database write idempotent on the key.

**In dimah-s3:** presign returns an HMAC-signed [upload ticket](https://s3.dimah.dev/docs/server/upload-tickets) that names the route, the key, and the declared file. Confirm and every multipart call send only the ticket, so the client cannot change the key, route, or size in between. `ticketSubject` binds it to the user who started the upload.

## 5. Trusting the declared type

Even signed, the type is what the browser declared. A file named `cat.png`, sent as `image/png`, can hold HTML or an SVG with a script in it. If your app serves it inline from a domain your users trust, it runs as a page in that origin.

**The fix:** check the bytes, then serve with care.

- Read the first bytes of the stored object with a ranged GET and compare them with the type's signature. A PNG starts with `89 50 4E 47`, a JPEG with `FF D8 FF`. Delete the object when they don't match.
- Serve user files as attachments unless the type is one you know is safe to show, such as images, PDF, and video. Never serve HTML or SVG uploads inline from your app's origin.

```ts
import { GetObjectCommand } from "@aws-sdk/client-s3";

const { Body } = await s3.send(
  new GetObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Range: "bytes=0-11",
  }),
);
const bytes = await Body!.transformToByteArray();
const isPng =
  bytes[0] === 0x89 &&
  bytes[1] === 0x50 &&
  bytes[2] === 0x4e &&
  bytes[3] === 0x47;
```

**In dimah-s3:** `verifyContent: true` reads the first bytes after confirm and deletes a file whose bytes do not match its type, with `FILE_CONTENT_MISMATCH`. It also turns on SHA-256 checksums, so the bytes it checked are the bytes that stay. Downloads open in the browser only for known safe types; HTML, SVG, and other types that run as a page download as attachments.

## A few more

- **Keys in the browser bundle.** `NEXT_PUBLIC_S3_SECRET_ACCESS_KEY` ships your secret to every visitor. Create the `S3Client` on the server only.
- **The SDK's checksum default.** Recent versions of AWS SDK v3 put a checksum in presigned URLs, `x-amz-checksum-crc32`, computed before any file exists, so S3 rejects the real upload. Create the client that signs with `requestChecksumCalculation: "WHEN_REQUIRED"`.
- **Abandoned multipart uploads.** Parts of an upload that never completes stay in the bucket, and you pay for them. Add a lifecycle rule that aborts incomplete multipart uploads.

## The short version

| Mistake                         | Fix                                                         |
| ------------------------------- | ----------------------------------------------------------- |
| The browser picks the key       | The server picks it, with a random id. Check keys sent back |
| Size and type are not signed    | Check them, then sign `content-length` and `content-type`   |
| The browser's "done" is trusted | `HeadObject`, and save the size and type S3 reports         |
| Confirm forgets the presign     | A signed ticket, bound to the user                          |
| The declared type is trusted    | Check the first bytes. Serve unknown types as attachments   |

Each fix is a few lines. All five together, plus multipart, retries, and a client that follows the same protocol, are the part every app builds again. In dimah-s3, a route declares the policy and the server runs every check above:

**`lib/s3.ts`**

```ts
export const s3 = dimahS3({
  client: awsS3,
  bucket: process.env.S3_BUCKET!,
  guard: async ({ request }) => {
    const session = await getSession(request);
    if (!session) throw s3Error("UNAUTHORIZED");
    return { locals: { userId: session.userId } };
  },
  ticketSubject: ({ locals }) => locals.userId,
  routes: {
    avatar: route({
      upload: {
        fileTypes: ["image/png", "image/jpeg", "image/webp"],
        maxFileSize: 2 * 1024 * 1024, // 2 MB
        verifyContent: true,
        onConfirmed: async ({ key, object, locals }) => {
          // object.size and object.type come from S3, not from the browser.
          await db.file.upsert({
            where: { key },
            create: {
              key,
              size: object.size,
              type: object.type,
              userId: locals.userId!,
            },
            update: {},
          });
        },
      },
    }),
  },
});
```

To build it end to end, follow [Upload files to AWS S3 from Next.js](https://s3.dimah.dev/blog/aws-s3-nextjs-uploads).

More in the docs:

- [Security](https://s3.dimah.dev/docs/server/security): The full security model: keys, tickets, guards, and ownership.
- [Upload tickets](https://s3.dimah.dev/docs/server/upload-tickets): How the signed ticket carries an upload from presign to confirm.
- [Comparison](https://s3.dimah.dev/docs/comparison): Choose between dimah-s3, Better Upload, UploadThing, and Uppy.

---

I maintain dimah-s3, the open-source (MIT) library this post uses. This post first appeared on the [dimah-s3 blog](https://s3.dimah.dev/blog/presigned-upload-mistakes). The code is on [GitHub](https://github.com/dimah-kz/dimah-s3).
