A single presigned PUT is fine for photos. For a 2 GB video it fails in three ways. S3 takes at most 5 GiB in one PUT. A connection that drops at 90% starts the upload over from zero. And a single request often leaves bandwidth unused.

Multipart upload fixes all three. The file goes up in parts, several at a time, and a failed part is the only thing you send again. This post covers how S3 multipart works, what a browser upload needs on top of it to survive a reload, and how to build it in React with dimah-s3: big files go up in parts, the user can pause, and after a reload they pick the file again and the upload continues from the parts S3 already has.

## How S3 multipart works

Three calls make an upload:

1. `CreateMultipartUpload` starts it and returns an `UploadId`.
2. `UploadPart` sends one numbered part. S3 answers with the part's `ETag`.
3. `CompleteMultipartUpload` takes the part numbers and their ETags and assembles the object. Until then there is no object, only parts.

Two more manage it. `ListParts` returns the parts S3 already has, and `AbortMultipartUpload` deletes the parts of an upload you give up on.

| Limit                   | Value                                        |
| ----------------------- | -------------------------------------------- |
| Part size               | 5 MiB to 5 GiB. The last part can be smaller |
| Parts in one upload     | 10,000                                       |
| Object size             | 5 TiB                                        |
| One PUT, for comparison | 5 GiB                                        |

The limits interact. At the 5 MiB minimum, 10,000 parts reach only about 48.8 GiB, so a large file needs larger parts. A 2 GiB file in 8 MiB parts is 256 parts.

## What a browser upload adds

In a browser, only `UploadPart` bytes go straight to S3. Every other call goes through your server, because only the server holds credentials. A working upload needs more than the three calls:

- **A layout the server decides.** The server picks the part size from the declared file size, so the parts fit in 10,000 and every part but the last is the same size. Then it signs each part URL for that exact size, the way a single PUT should be signed (see [mistake 2](https://s3.dimah.dev/blog/presigned-upload-mistakes#leaving-the-size-and-type-unsigned)).
- **The ETags.** Complete needs every part's ETag. The usual way has the browser read the `ETag` header of each part response, which only works when the bucket's CORS exposes it, and send the list back. The other way: the server reads the parts with `ListParts` at complete, and the browser sends nothing it could get wrong.
- **One upload, end to end.** Sign part, complete, and abort must act on the upload the server started, with the layout it chose, for the user who started it. An `UploadId` and key that the browser sends back prove none of that.
- **State that survives a reload.** A `File` dies with the page. To resume, the browser must remember the upload for that file, ask which parts S3 has on the next visit, and send only the rest. The user has to pick the same file again: a page cannot read a local file without the user choosing it.
- **Cleanup.** Parts of an upload that nobody completes or aborts stay in the bucket. They do not show up as objects, and S3 bills them.
- **Integrity, if you want it.** A SHA-256 for each part, signed into the part URL, makes S3 reject a part whose bytes changed on the way.

That is a lot of code, which is why many apps skip resume, or skip multipart. The rest of this post builds it with dimah-s3, where the server owns each of these steps.

## Turn on multipart for a route

This assumes the server from [Upload files to AWS S3 from Next.js](https://s3.dimah.dev/blog/aws-s3-nextjs-uploads): the `S3Client`, the route handler, and the provider. Add a route for video:

**`lib/s3.ts`**

```ts
export const s3 = dimahS3({
  client: awsS3,
  bucket: process.env.S3_BUCKET!,
  routes: {
    video: route({
      upload: {
        fileTypes: ["video/*"],
        maxFileSize: 20 * 1024 * 1024 * 1024, // 20 GiB
        multipart: true,
        onConfirmed: async ({ key, object }) => {
          // Runs after S3 has assembled the file and the server checked it.
          console.log("Stored", key, object.size);
        },
      },
    }),
  },
});
```

On this route the React client sends files of 50 MiB or more in parts, and smaller files in one request. The server picks the layout at init: 8 MiB parts by default, larger when the file would need more than 10,000 parts. To change the starting size, pass `multipart: { partSize: 16 * 1024 * 1024 }`.

Each step of the upload is a call to your server:

| Call       | What the server does                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| Init       | Picks the key and the part layout, runs your guards, creates the upload, and returns a signed ticket |
| Sign part  | Checks the part number against the layout, and signs a PUT URL for exactly that part's size          |
| List parts | Returns the parts S3 already has, so the client can resume                                           |
| Complete   | Lists the parts itself, checks each one, assembles the object, reads it back, and runs `onConfirmed` |
| Abort      | Aborts the upload in S3                                                                              |

Every call after init sends only the [upload ticket](https://s3.dimah.dev/docs/server/upload-tickets), signed by the server. It names the route, the key, the upload id, and the layout, so the browser cannot point a part at another upload or change the size it declared. A missing part fails complete with `MULTIPART_PART_MISSING`, and a part of the wrong size with `UPLOAD_SIZE_MISMATCH`.

The browser never handles an ETag, so the bucket's CORS needs `PUT` and exposes no `ETag` header.

## Upload with progress and pause

**`components/video-upload.tsx`**

```tsx
"use client";

import { useUpload } from "@dimah-s3/react";
import { Upload, UploadDropzone, UploadToasts } from "@dimah-s3/ui";

export function VideoUpload() {
  const upload = useUpload({ route: "video" });

  return (
    <>
      <Upload upload={upload}>
        <UploadDropzone />
      </Upload>
      <UploadToasts upload={upload} />
    </>
  );
}
```

Drop a large video. Four parts upload at a time (`concurrentParts`), and a part that fails on a network error retries with exponential backoff. While the multipart upload is in flight, the status shows **Pause**. **Resume** continues from the parts S3 already has.

## Resume after a reload

Pause works while the page is open. To survive a reload or a closed tab, give the hook an upload store:

**`lib/upload-store.ts`**

```ts
import { createLocalStorageUploadStore } from "@dimah-s3/react/engine";

export const uploadStore = createLocalStorageUploadStore();
```

**`components/video-upload.tsx`**

```tsx
import { uploadStore } from "@/lib/upload-store";

const upload = useUpload({ route: "video", uploadStore });
```

Here is what happens:

1. After init, before it sends a part, the client saves a record: the upload ticket, the key, the upload id, and the server's layout. Not the file.
2. The user reloads in the middle. The upload stops, and both the record and the upload in S3 stay.
3. The user picks the same file again. The client finds the record by route, file name, size, and last-modified time, asks the server which parts S3 has, and sends only the rest.
4. When the upload completes or is cancelled, the record is deleted.

If the ticket has expired, or S3 no longer knows the upload, the client aborts it, deletes the record, and starts over. To resume on another device, store the records in your own API with a [custom store](https://s3.dimah.dev/docs/react/upload-store#custom-store). The user still picks the same local file.

To try it, slow the network in your browser's developer tools, drop a file over 50 MiB, and reload halfway. Drop the same file again: the progress picks up where it stopped.

## Check every part

Set `checksum: true` on the route, and each part carries its SHA-256. The client hashes each part as it streams, the server signs the hash into the part URL, and S3 rejects a part whose bytes do not match:

```ts
upload: {
  fileTypes: ["video/*"],
  maxFileSize: 20 * 1024 * 1024 * 1024,
  multipart: true,
  checksum: true,
},
```

## Clean up abandoned uploads

A user who never comes back leaves parts in the bucket. A multipart ticket is valid for a day, and abort accepts it for 7 more, but abort only runs when a client calls it. Let S3 clean up instead, with a lifecycle rule:

**`lifecycle.json`**

```json
{
  "Rules": [
    {
      "ID": "abort-incomplete-multipart-uploads",
      "Status": "Enabled",
      "Filter": { "Prefix": "" },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
    }
  ]
}
```

```bash
aws s3api put-bucket-lifecycle-configuration \
  --bucket your-bucket-name \
  --lifecycle-configuration file://lifecycle.json
```

This command replaces the bucket's lifecycle rules, so add the rule to any you already have. In the S3 console, the same rule is under the bucket's **Management** tab, as a lifecycle rule that deletes incomplete multipart uploads.

## Build your own controls

The UI is optional. `useUpload` gives every file's phase and progress, and `pause` and `resume` take a file id:

**`components/video-uploader.tsx`**

```tsx
"use client";

import { useUpload } from "@dimah-s3/react";
import { uploadStore } from "@/lib/upload-store";

export function VideoUploader() {
  const upload = useUpload({ route: "video", uploadStore });
  const file = upload.file;

  return (
    <div>
      <div {...upload.getRootProps()}>
        <input {...upload.getInputProps()} />
        Drop a video, or click to pick one
      </div>
      {file ? (
        <p>
          {file.fileName}: {file.progress.percent}%{" "}
          {file.phase === "uploading" ? (
            <button type="button" onClick={() => upload.pause(file.id)}>
              Pause
            </button>
          ) : null}
          {file.phase === "paused" ? (
            <button type="button" onClick={() => upload.resume(file.id)}>
              Resume
            </button>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
```

The buttons sit outside the dropzone, so a click on them does not open the file picker.

More in the docs:

- [Multipart Hooks](https://s3.dimah.dev/docs/server/hooks/multipart): Part layout, per-part guards, checksums, and retries.
- [Upload Store](https://s3.dimah.dev/docs/react/upload-store): Resume records in localStorage, memory, or your own API.
- [useUpload](https://s3.dimah.dev/docs/react/hooks/upload): The queue, pause, cancel, retries, and every option.

---

I maintain dimah-s3, the open-source (MIT) library this post uses. This post first appeared on the [dimah-s3 blog](https://s3.dimah.dev/blog/resumable-multipart-uploads). The code is on [GitHub](https://github.com/dimah-kz/dimah-s3).
