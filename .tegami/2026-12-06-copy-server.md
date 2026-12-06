---
packages:
  "@dimah-s3/server": minor
---

### Copy a stored object into a route

Turn copies on for a route with `upload: { copy: true }`. `s3.api.copy` and `POST /copy` then copy a stored object into it with `CopyObject`: the bytes stay in the bucket, and the copy runs the route's upload policy like a new upload. A copy stores bytes the caller never sends, so turn it on with a quota or a guard that limits it.

- **Read check.** The source route's `download.guard` runs with `operation: "copy"`. The source route needs `download`, and both routes the same `S3Client`.
- **Upload policy.** `fileTypes`, `maxFileSize`, `upload.object`, `upload.guard`, `onStart`, and `onConfirmed` run with `kind: "copy"` and `source`, the original's route, bucket, key, and HeadObject view (`CopySource`). `confirmGuard` does not run. A refused copy is deleted and runs `onRejected`.
- **Large sources.** Up to 5 GiB, one `CopyObject` writes the copy. On a route with `upload.multipart`, a larger source is copied in parts with `UploadPartCopy`, up to 5 TiB, and `onStart` and `onConfirmed` receive the `uploadId`. A failure or a disconnect aborts the upload. Without `upload.multipart`, a source over 5 GiB returns `FILE_TOO_LARGE`.
- **Consistency.** A source that changes during the copy returns `409 CONFLICT`. The confirm deadline is 15 minutes plus a minute per GiB.
- **Types.** `S3Operation` and `UploadKind` gain `"copy"`, `CopySource` is exported, and the route catalog reports `upload.copy`.
- **Testing.** `createMemoryS3` serves `CopyObjectCommand` and `UploadPartCopyCommand`, with `MetadataDirective`, `TaggingDirective`, `CopySourceRange`, and `CopySourceIfMatch`.
- **Reserved id.** A plugin can no longer use the id `copy`: the core `/copy` endpoint owns that path.
