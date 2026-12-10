Avatars and logos are public: anyone who sees the page sees the image. Serve them from a public bucket with a long cache, give every upload a new key, keep that key on the user, and delete the image it replaces. This guide builds on [Authentication](https://s3.dimah.dev/docs/guides/authentication), whose `db()` plugin checks who may delete each image. The examples use Prisma.

### Create a public bucket

Create a second bucket that everyone can read, behind a custom domain or a CDN. Private files stay in your first bucket.

- **Cloudflare R2** has no object ACLs, so a bucket is public or private as a whole. Connect a custom domain to the new bucket, as the [R2 guide](https://s3.dimah.dev/docs/providers/cloudflare-r2#public-files) shows.
- **Amazon S3**: allow public reads with a bucket policy, or serve the bucket through CloudFront, as the [Amazon S3 guide](https://s3.dimah.dev/docs/providers/aws-s3#public-files) shows.

Give it the same CORS rule as your first bucket: the browser uploads to it directly. Then add both values to `.env`:

**`.env`**

```bash
S3_PUBLIC_BUCKET="your-public-bucket"
S3_PUBLIC_BASE_URL="https://images.your-app.example"
```

### Add a column for the key

Give your user table a nullable `avatarKey` column: `avatarKey String?` in Prisma. Store the key, not a URL, so the public domain can change later.

### Add the avatar route

**`lib/s3.ts`**

```ts
import { route } from "@dimah-s3/server";
import { prisma } from "@/lib/prisma";

const imageUpload = {
  fileTypes: ["image/png", "image/jpeg", "image/webp"],
  maxFileSize: 2 * 1024 * 1024, // 2 MB
  // Reads the first bytes, so a renamed file is refused.
  verifyContent: true,
};

// Every upload gets a new key, so its URL can be cached for a year.
const immutable = "public, max-age=31536000, immutable";

export const s3 = dimahS3({
  // client, bucket, guard, plugins
  routes: {
    avatar: route({
      bucket: process.env.S3_PUBLIC_BUCKET!,
      upload: {
        ...imageUpload,
        object: async ({ locals }) => {
          const user = await prisma.user.findUnique({
            where: { id: locals.userId! },
          });
          return {
            keyFolder: locals.userId, // avatar/{userId}/{uuid}/{name}
            cacheControl: immutable,
            previousKey: user?.avatarKey ?? undefined,
          };
        },
        onConfirmed: async ({ key, locals }) => {
          await prisma.user.update({
            where: { id: locals.userId! },
            data: { avatarKey: key },
          });
        },
      },
      download: true,
      delete: {
        onDeleted: async ({ locals }) => {
          await prisma.user.update({
            where: { id: locals.userId! },
            data: { avatarKey: null },
          });
        },
      },
    }),
  },
});
```

- `bucket` sends this route's objects to the public bucket. The other routes keep the instance bucket.
- `previousKey` names the image the upload replaces. The server deletes it after every `onConfirmed` hook has succeeded, so a failed save keeps the old image. `db()` marks its row deleted too.
- `verifyContent` deletes a file whose first bytes are not the image its type claims, with `FILE_CONTENT_MISMATCH`.
- `onConfirmed` runs at least once per upload. Saving the same key twice is harmless.
- `db()` lets only the user who uploaded an image delete it, so `delete` needs no guard of yours. A [storage quota](https://s3.dimah.dev/docs/guides/storage-quotas) counts each picture against its owner.

### Build the image URL

On the server, turn a key into its public URL with [`buildPublicObjectUrl`](https://s3.dimah.dev/docs/core#helpers), which encodes each part of the key:

**`lib/public-url.ts`**

```ts
import { buildPublicObjectUrl } from "@dimah-s3/core";

export function publicUrl(key: string | null) {
  return key
    ? buildPublicObjectUrl({ baseURL: process.env.S3_PUBLIC_BASE_URL!, key })
    : null;
}
```

Render it like any image URL, such as `<img src={publicUrl(user.avatarKey)} />` in a Server Component. For `next/image`, add the public domain to `images.remotePatterns`.

### Add the picker

[`AvatarUpload`](https://s3.dimah.dev/docs/ui/components/avatar-upload) shows the current image and uploads a new one when clicked:

**`app/settings/profile-photo.tsx`**

```tsx
"use client";

import { useDelete, useUpload } from "@dimah-s3/react";
import { AvatarUpload, UploadToasts } from "@dimah-s3/ui";
import { useRouter } from "next/navigation";

export function ProfilePhoto({ avatarKey }: { avatarKey: string | null }) {
  const router = useRouter();
  const upload = useUpload({ route: "avatar", accept: ["image/*"] });
  const { remove } = useDelete({ route: "avatar" });

  return (
    <div className="flex items-center gap-4">
      <AvatarUpload
        upload={upload}
        route="avatar"
        objectKey={avatarKey}
        label="Change profile picture"
        onUploaded={() => router.refresh()}
      />
      {avatarKey ? (
        <button
          type="button"
          onClick={async () => {
            await remove(avatarKey);
            router.refresh();
          }}
        >
          Remove picture
        </button>
      ) : null}
      <UploadToasts upload={upload} />
    </div>
  );
}
```

The server has saved the new key by the time `onUploaded` runs, so the refresh reads it.

## Logos

An organization's logo is the same route with the organization as its owner: key it under `locals.organizationId`, save it on the organization, and check the permission to change it with the route guard from [Organizations](https://s3.dimah.dev/docs/guides/organizations):

**`lib/s3.ts`**

```ts
logo: route({
  bucket: process.env.S3_PUBLIC_BUCKET!,
  guard: organizationGuard,
  upload: {
    ...imageUpload,
    object: async ({ locals }) => {
      const organization = await prisma.organization.findUnique({
        where: { id: locals.organizationId! },
      });
      return {
        keyFolder: locals.organizationId, // logo/{organizationId}/{uuid}/{name}
        cacheControl: immutable,
        previousKey: organization?.logoKey ?? undefined,
      };
    },
    onConfirmed: async ({ key, locals }) => {
      await prisma.organization.update({
        where: { id: locals.organizationId! },
        data: { logoKey: key },
      });
    },
  },
  download: true,
}),
```

Pass `shape="square"` to `AvatarUpload` for a logo. The `resolveScope` from Organizations already gives the `logo` route the organization's scope.

## Without db()

Without the plugin, nothing records who uploaded an image. Check the key's folder before a delete:

**`lib/s3.ts`**

```ts
import { s3Error } from "@dimah-s3/server";

delete: {
  guard: ({ key, locals }) => {
    if (!key.startsWith(`avatar/${locals.userId}/`)) {
      throw s3Error("FORBIDDEN");
    }
  },
  onDeleted: async ({ locals }) => {
    // as above
  },
},
```

The rest of the route stays as it is: the key lives on the user, and only `onConfirmed` writes it.

## Check it works

1. Pick a picture. It shows on the button, and `publicUrl(avatarKey)` opens it on your public domain.
2. Pick another one. Under `avatar/{your id}/` in the public bucket, only the new object is left.
3. Rename a text file to `photo.png` and pick it. The upload fails with `FILE_CONTENT_MISMATCH`, and the old picture stays.
4. Signed in as another user, delete your picture's key with [`useDelete`](https://s3.dimah.dev/docs/react/hooks/delete). The server answers `404` with the code `OBJECT_NOT_FOUND` (`403 FORBIDDEN` without `db()`).

dimah-s3 stores each image as uploaded. For thumbnails or other sizes, put an image service or `next/image` in front of the public domain.

## Next steps

More in the docs:

- [Avatar Upload](https://s3.dimah.dev/docs/ui/components/avatar-upload): Sizes, shapes, and every prop of the picture button.
- [Providers](https://s3.dimah.dev/docs/providers#make-files-public): Public buckets, CDNs, and public URLs on each provider.
- [Routes](https://s3.dimah.dev/docs/server/routes#replace-an-object): Fixed keys, previousKey, and the other ways to replace an object.

---

I maintain dimah-s3, the open-source (MIT) library this guide uses. This guide is a page of the [dimah-s3 docs](https://s3.dimah.dev/docs/guides/profile-pictures), where it stays up to date.

{% github dimah-kz/dimah-s3 %}
