"use client";

import { useUpload } from "@dimah-s3/react";
import { Upload, UploadDropzone, UploadToasts } from "@dimah-s3/ui";

export default function Home() {
  const upload = useUpload({ route: "avatar" });

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">dimah-s3</h1>
        <p className="mt-2 text-muted-foreground">
          Next.js starter — drop an image to upload it to your bucket
        </p>
      </div>

      <div className="w-full max-w-md">
        <Upload upload={upload}>
          <UploadDropzone />
        </Upload>
      </div>
      <UploadToasts upload={upload} />

      <p className="max-w-sm text-center text-xs text-muted-foreground">
        Fill the <code className="rounded bg-muted px-1 py-0.5">S3_*</code>{" "}
        values in <code className="rounded bg-muted px-1 py-0.5">.env</code>.
        Browser uploads need bucket CORS.
      </p>
    </main>
  );
}
