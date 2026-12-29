"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import { LoaderCircle, Play } from "lucide-react";
import { useReducedMotion, type Transition } from "motion/react";
import { AnimateView } from "motion/react-animate-view";
import { useDelete, useFetchDownload, useUpload } from "@dimah-s3/react";
import {
  Delete,
  DeleteToasts,
  DeleteTrigger,
  Download,
  DownloadToasts,
  DownloadTrigger,
  FileAttachment,
  Upload,
  UploadDropzone,
  UploadDropzoneTrigger,
  UploadStatus,
  UploadToasts,
  toast,
} from "@dimah-s3/ui";
import { DemoS3Provider } from "@/components/demo-s3-provider";
import { easeSmooth } from "@/lib/motion";
import {
  forgetDemoFile,
  getDemoFileUrl,
  rememberDemoFile,
} from "@/lib/demo/client-object-store";

const ROUTE = "uploads";
const sample = {
  name: "Mountains.jpg",
  src: "/demo/uploads/mountains/Mountains.jpg",
};
/** Newest first; older files leave the list. */
const MAX_SHOWN = 4;

/*
 * The list changes inside transitions, so each card animates with Motion's
 * `AnimateView`: a new card scales up into place, a deleted one shrinks away,
 * and the cards around them settle with a soft spring. Under reduced motion
 * cards only fade, and the others move at once.
 */
const cardTransition: Transition = {
  duration: 0.35,
  ease: easeSmooth,
  layout: { type: "spring", bounce: 0.15, visualDuration: 0.4 },
};
const cardTransitionReduced: Transition = {
  duration: 0.35,
  ease: easeSmooth,
  layout: { duration: 0 },
};
const cardEnter = { opacity: [0, 1], transform: ["scale(0.96)", "none"] };
const cardExit = { opacity: [1, 0], transform: ["none", "scale(0.96)"] };
const cardFadeIn = { opacity: [0, 1] };
const cardFadeOut = { opacity: [1, 0] };

type DemoObject = {
  key: string;
  name: string;
  size: number;
  type: string;
  previewUrl: string | null;
};

/**
 * Homepage demo: upload files, then download or delete each one from its card.
 * The hero window (`hero-demo.tsx`) draws the frame around it.
 */
export function LiveDemo() {
  return (
    <DemoS3Provider>
      <DemoFiles />
    </DemoS3Provider>
  );
}

function DemoFiles() {
  const [objects, setObjects] = useState<DemoObject[]>([]);
  const [loadingSample, setLoadingSample] = useState(false);
  const reduced = useReducedMotion();
  // Every key this demo remembered, so unmount frees the object URLs.
  const keysRef = useRef(new Set<string>());

  useEffect(() => {
    const keys = keysRef.current;
    return () => {
      for (const key of keys) forgetDemoFile(key);
    };
  }, []);

  const upload = useUpload({
    route: ROUTE,
    maxFiles: 3,
    maxFileSize: 75 * 1024 * 1024,
    append: true,
    onSuccess: (result, file) => {
      // Demo only: keep the bytes in the browser for the preview and download.
      rememberDemoFile(result.key, file);
      keysRef.current.add(result.key);
      const type = result.type ?? file.type;
      const object: DemoObject = {
        key: result.key,
        name: result.name ?? file.name,
        size: result.size,
        type,
        previewUrl: type.startsWith("image/")
          ? getDemoFileUrl(result.key)
          : null,
      };
      startTransition(() =>
        setObjects((current) => [object, ...current].slice(0, MAX_SHOWN)),
      );
    },
  });
  const download = useFetchDownload({ route: ROUTE });
  const remove = useDelete({ route: ROUTE });

  async function trySample() {
    setLoadingSample(true);
    try {
      const response = await fetch(sample.src);
      if (!response.ok) throw new Error("Sample unavailable");
      const blob = await response.blob();
      await upload.handleFiles(
        new File([blob], sample.name, { type: blob.type }),
      );
    } catch {
      toast.add({
        type: "error",
        title: "Couldn’t load the sample. Try again.",
      });
    } finally {
      setLoadingSample(false);
    }
  }

  /** What the card says while its file transfers. `undefined` shows the size. */
  const activity = (key: string) => {
    if (remove.pendingKeys.includes(key)) return "Deleting…";
    if (!download.pendingKeys.includes(key)) return undefined;
    const operation = download.get(key);
    return operation?.phase === "downloading" ? (
      <span className="tabular-nums">
        Downloading · {Math.round(operation.progress.percent)}%
      </span>
    ) : (
      "Preparing download…"
    );
  };

  return (
    <div className="flex w-full flex-col *:data-[slot=upload-status]:mt-3">
      {/* Uploaded files leave the status and move to the list below. */}
      <Upload upload={upload} hideUploaded>
        <UploadDropzone className="relative items-center gap-0 overflow-hidden rounded-xl border border-dashed border-fd-foreground/25 bg-fd-background/70 p-0 pb-5 sm:pb-8 lg:pb-10">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-48 demo-dots mask-[radial-gradient(ellipse_at_center,black,transparent_72%)] text-fd-foreground/15"
          />
          <UploadDropzoneTrigger
            data-landing-cta="Browse files"
            className="relative w-full rounded-none px-3 pt-5 pb-4 hover:bg-transparent focus-visible:ring-inset sm:pt-8 sm:pb-6 lg:pt-10"
          />
          <button
            type="button"
            data-landing-cta="Try a sample file"
            onClick={trySample}
            disabled={loadingSample || upload.isPending}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-fd-foreground/15 bg-card px-4 text-sm font-medium shadow-xs transition-colors hover:bg-fd-accent disabled:cursor-wait disabled:opacity-70 dark:bg-fd-secondary"
          >
            {loadingSample ? (
              <LoaderCircle
                aria-hidden
                className="size-3.5 motion-safe:animate-spin"
              />
            ) : (
              <Play aria-hidden className="size-3.5 fill-current" />
            )}
            Try a sample file
          </button>
        </UploadDropzone>
        <UploadStatus />
      </Upload>

      <Download download={download}>
        <Delete
          delete={remove}
          onDeleted={(result) => {
            for (const key of result.deleted) keysRef.current.delete(key);
            startTransition(() =>
              setObjects((current) =>
                current.filter(
                  (object) => !result.deleted.includes(object.key),
                ),
              ),
            );
          }}
        >
          {objects.length > 0 ? (
            <ul
              aria-label="Uploaded files"
              className="mt-3 flex flex-col gap-2"
            >
              {objects.map((object) => (
                <AnimateView
                  key={object.key}
                  transition={reduced ? cardTransitionReduced : cardTransition}
                  enter={reduced ? cardFadeIn : cardEnter}
                  exit={reduced ? cardFadeOut : cardExit}
                >
                  <li>
                    <FileAttachment
                      state="done"
                      fileName={object.name}
                      fileSize={object.size}
                      contentType={object.type}
                      previewUrl={object.previewUrl}
                      description={activity(object.key)}
                      actions={
                        <>
                          <DownloadTrigger
                            data-landing-cta="Download demo file"
                            objectKey={object.key}
                            fileName={object.name}
                            fileSize={object.size}
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`Download ${object.name}`}
                            tooltip="Download"
                          />
                          <DeleteTrigger
                            data-landing-cta="Delete demo file"
                            objectKey={object.key}
                            fileName={object.name}
                            fileSize={object.size}
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`Delete ${object.name}`}
                            tooltip="Delete"
                          />
                        </>
                      }
                    />
                  </li>
                </AnimateView>
              ))}
            </ul>
          ) : null}
        </Delete>
      </Download>

      <UploadToasts upload={upload} />
      <DownloadToasts download={download} />
      <DeleteToasts delete={remove} />
    </div>
  );
}
