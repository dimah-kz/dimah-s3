"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import Image from "next/image";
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

/** The center photo is also the file visitors can try. */
function FileStack() {
  return (
    <span
      aria-hidden
      className="relative mb-3 flex h-20 w-55 scale-85 items-center justify-center sm:mb-5 sm:h-24 sm:scale-100"
    >
      <span className="absolute left-4 flex h-20 w-16 translate-y-1 -rotate-15 flex-col gap-1 rounded-lg border border-black/10 bg-white p-2 shadow-lg motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-x-2 motion-safe:group-hover:-rotate-20">
        <span className="mb-1 w-fit rounded-sm bg-red-500 px-1 text-[10px] font-bold text-white">
          PDF
        </span>
        <span className="h-1 w-3/4 rounded-full bg-neutral-400" />
        <span className="h-1 rounded-full bg-neutral-200" />
        <span className="h-1 rounded-full bg-neutral-200" />
        <span className="h-1 w-2/3 rounded-full bg-neutral-200" />
      </span>
      <span className="absolute right-2 grid size-20 translate-y-1 rotate-15 place-items-center overflow-hidden rounded-xl border-[3px] border-white/90 bg-neutral-800 shadow-lg motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-2 motion-safe:group-hover:rotate-20">
        <Image
          src="/demo/uploads/aurora/Aurora.jpg"
          alt=""
          width={80}
          height={80}
          draggable={false}
          className="absolute size-full object-cover"
        />
        <span className="relative ms-3 grid size-7 place-items-center rounded-full bg-black/35 ring-1 ring-white/60 backdrop-blur-xs">
          <Play className="ms-0.5 size-3.5 fill-white text-white" />
        </span>
      </span>
      <Image
        src={sample.src}
        alt=""
        width={108}
        height={88}
        draggable={false}
        loading="eager"
        className="relative h-22 w-27 -translate-y-1 rounded-xl border-4 border-white bg-white object-cover shadow-[0_6px_18px_rgb(0_0_0/0.24)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-2"
      />
    </span>
  );
}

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
        <UploadDropzone className="relative items-center gap-0 overflow-hidden rounded-xl border border-dashed border-fd-foreground/25 bg-fd-background/70 p-0 pb-6 lg:pb-10">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(currentColor_0.8px,transparent_1px)] mask-[radial-gradient(ellipse_at_center,black,transparent_72%)] bg-size-[14px_14px] text-fd-foreground/15"
          />
          <UploadDropzoneTrigger
            data-landing-cta="Browse files"
            className="group w-full gap-1 rounded-none px-2 pt-5 pb-4 hover:bg-transparent focus-visible:ring-inset sm:pt-7 lg:pt-11 lg:pb-6"
          >
            <FileStack />
            <span className="font-medium tracking-tight">
              {upload.isDragReject ? (
                "These files can’t be uploaded"
              ) : upload.isDragActive ? (
                "Drop to upload"
              ) : (
                <>
                  Drop files here or{" "}
                  <span className="text-fd-primary underline-offset-4 group-hover:underline">
                    browse
                  </span>
                </>
              )}
            </span>
            <span
              aria-hidden
              className="text-xs text-fd-muted-foreground sm:text-[0.8125rem]"
            >
              Images, PDFs or videos · 75 MB max
            </span>
          </UploadDropzoneTrigger>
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
