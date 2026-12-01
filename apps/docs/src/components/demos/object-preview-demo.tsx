"use client";

import { useState } from "react";
import { EyeIcon } from "lucide-react";
import { useUpload } from "@dimah-s3/react";
import {
  ObjectPreview,
  ObjectPreviewDialog,
  Upload,
  UploadToasts,
  UploadTrigger,
  type ObjectPreviewFile,
} from "@dimah-s3/ui";
import { Button } from "@/components/ui/button";
import { rememberDemoFile } from "@/lib/demo/client-object-store";

export function ObjectPreviewDemo() {
  const [file, setFile] = useState<ObjectPreviewFile | null>(null);
  const [open, setOpen] = useState(false);
  const upload = useUpload({
    route: "previews",
    accept: ["image/*", "application/pdf", "video/*", "audio/*", "text/plain"],
    maxFileSize: 25 * 1024 * 1024,
    onSuccess: (result, picked) => {
      // Demo only: keep the bytes in the browser so the file can be shown.
      rememberDemoFile(result.key, picked);
      setFile({
        objectKey: result.key,
        fileName: picked.name,
        contentType: picked.type,
        fileSize: picked.size,
      });
    },
  });

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {file ? (
        <ObjectPreview
          route="previews"
          objectKey={file.objectKey}
          fileName={file.fileName}
          contentType={file.contentType}
          fileSize={file.fileSize}
          className="h-72 rounded-xl border bg-fd-muted/40"
        />
      ) : (
        <div className="flex h-72 items-center justify-center rounded-xl border border-dashed text-sm text-fd-muted-foreground">
          Pick an image, PDF, video, audio, or text file
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Upload upload={upload}>
          <UploadTrigger size="sm">Choose a file</UploadTrigger>
        </Upload>
        <Button
          size="sm"
          variant="outline"
          disabled={!file}
          onClick={() => setOpen(true)}
        >
          <EyeIcon data-icon="inline-start" />
          Open in a dialog
        </Button>
      </div>
      <ObjectPreviewDialog
        route="previews"
        file={open ? file : null}
        onOpenChange={setOpen}
      />
      <UploadToasts upload={upload} />
    </div>
  );
}
