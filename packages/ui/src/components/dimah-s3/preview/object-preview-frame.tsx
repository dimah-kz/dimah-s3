"use client";

import {
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { fileNameFromKey } from "@dimah-s3/core";
import {
  useFormatError,
  useFormatFileSize,
  type AnyDownloadReturn,
  type UseObjectPreviewReturn,
} from "@dimah-s3/react";
import { useTranslations } from "@fuma-translate/react";
import { ExternalLinkIcon, RotateCwIcon } from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { FileTypeGlyph } from "@/components/dimah-s3/attachment/file-type-glyph";
import { Download } from "@/components/dimah-s3/download/download";
import { DownloadTrigger } from "@/components/dimah-s3/download/download-trigger";

/*
 * The view `ObjectPreview` and `ObjectPreviewDialog` share. The dialog calls
 * `useObjectPreview` itself, for its header, and hands the result here.
 */

/** The name a preview shows: `fileName`, else the key's file name. */
export function previewName(
  objectKey: string | null,
  fileName: string | undefined,
): string {
  return (
    fileName ?? (objectKey ? (fileNameFromKey(objectKey) ?? objectKey) : "")
  );
}

/**
 * The root and view of a preview, for a `useObjectPreview` return. `name`
 * is shown and names the media; `fileName` is what Download saves and the
 * glyph reads, and defaults to `name`.
 */
export function ObjectPreviewFrame({
  preview,
  name,
  fileName = name,
  contentType,
  fileSize,
  download,
  render,
  className,
  ...props
}: Omit<ComponentProps<"div">, "children"> & {
  preview: UseObjectPreviewReturn;
  name: string;
  fileName?: string;
  contentType?: string | null;
  fileSize?: number | null;
  download?: AnyDownloadReturn;
  render?: (preview: UseObjectPreviewReturn) => ReactNode | undefined;
}) {
  const custom = render?.(preview);
  const body =
    custom !== undefined ? (
      custom
    ) : (
      <PreviewBody
        preview={preview}
        name={name}
        fileName={fileName}
        contentType={preview.contentType ?? contentType ?? undefined}
        fileSize={fileSize}
        download={download}
      />
    );

  return (
    <div
      data-slot="object-preview"
      data-status={preview.status}
      data-kind={preview.kind ?? undefined}
      aria-busy={preview.status === "loading" || undefined}
      {...props}
      className={cn(
        "relative flex min-h-0 min-w-0 flex-col items-center justify-center overflow-hidden",
        className,
      )}
    >
      {download ? <Download download={download}>{body}</Download> : body}
    </div>
  );
}

type BodyProps = {
  preview: UseObjectPreviewReturn;
  name: string;
  fileName: string;
  contentType: string | undefined;
  fileSize: number | null | undefined;
  download: AnyDownloadReturn | undefined;
};

/** The built-in view for the preview's status and kind. */
function PreviewBody({
  preview,
  name,
  fileName,
  contentType,
  fileSize,
  download,
}: BodyProps) {
  const t = useTranslations();
  const formatError = useFormatError();
  const source = usePreviewSource(preview);
  const pdfViewer = usePdfViewer();
  const panel = (description: ReactNode, actions?: ReactNode) => (
    <FilePanel
      name={name}
      fileName={fileName}
      contentType={contentType}
      fileSize={fileSize}
      description={description}
      objectKey={preview.objectKey}
      download={download}
      actions={actions}
    />
  );

  switch (preview.status) {
    case "idle":
      return null;
    case "loading":
      return (
        <Spinner
          className="size-6 text-dimah-s3-muted-foreground"
          aria-label={t("Loading preview", { note: "object preview" })}
        />
      );
    case "error":
      return panel(
        preview.error ? formatError(preview.error) : null,
        <Button variant="outline" onClick={preview.refresh}>
          <RotateCwIcon data-icon="inline-start" />
          {t("Try again", { note: "object preview" })}
        </Button>,
      );
    case "ready":
      break;
  }

  const { kind } = preview;
  const src = source.src;
  if (kind === null || src === null) {
    return panel(t("No preview available", { note: "object preview" }));
  }
  if (source.failed) {
    return panel(
      t("This file cannot be shown here.", { note: "object preview" }),
    );
  }

  switch (kind) {
    case "image":
      return (
        <img
          data-slot="object-preview-image"
          src={src}
          alt={name}
          decoding="async"
          draggable={false}
          className="max-h-full max-w-full object-contain"
          onError={source.fail}
        />
      );
    case "video":
      return (
        // eslint-disable-next-line jsx-a11y-x/media-has-caption -- a stored file comes with no caption track.
        <video
          data-slot="object-preview-video"
          src={src}
          aria-label={name}
          controls
          playsInline
          preload="metadata"
          className="max-h-full max-w-full"
          onError={source.failMedia}
          onLoadedMetadata={source.resumeMedia}
        />
      );
    case "audio":
      return (
        <div className="flex w-full max-w-md flex-col items-center gap-4 p-6">
          <FileTypeGlyph
            fileName={fileName}
            contentType={contentType}
            className="size-24"
          />
          <p className="max-w-full truncate text-sm font-medium" dir="auto">
            {name}
          </p>
          {/* eslint-disable-next-line jsx-a11y-x/media-has-caption -- a stored file comes with no caption track. */}
          <audio
            data-slot="object-preview-audio"
            src={src}
            aria-label={name}
            controls
            preload="metadata"
            className="w-full"
            onError={source.failMedia}
            onLoadedMetadata={source.resumeMedia}
          />
        </div>
      );
    case "pdf":
      if (!pdfViewer) {
        return panel(
          t("This browser cannot show PDF files here.", {
            note: "object preview",
          }),
          <OpenInNewTab url={preview.url ?? src} />,
        );
      }
      return (
        <iframe
          data-slot="object-preview-frame"
          src={src}
          title={name}
          className="size-full flex-1 border-0 bg-white"
        />
      );
    case "text":
      return <TextView text={preview.text} name={name} />;
  }
}

/** The start of a text file, with a note when it goes on. */
function TextView({
  text,
  name,
}: {
  text: UseObjectPreviewReturn["text"];
  name: string;
}) {
  const t = useTranslations();
  if (!text) return null;
  return (
    <div className="flex size-full min-h-0 flex-col">
      {text.value === "" ? (
        <p className="m-auto text-sm text-dimah-s3-muted-foreground">
          {t("This file is empty.", { note: "object preview" })}
        </p>
      ) : (
        <pre
          data-slot="object-preview-text"
          dir="auto"
          // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- the keyboard scrolls a box only once it has focus.
          tabIndex={0}
          aria-label={name}
          className="min-h-0 flex-1 overflow-auto p-4 text-start font-mono text-xs leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap outline-none focus-visible:ring-3 focus-visible:ring-dimah-s3-ring/50 focus-visible:ring-inset"
        >
          {text.value}
        </pre>
      )}
      {text.truncated ? (
        <p className="border-t border-dimah-s3-border px-4 py-2 text-xs text-dimah-s3-muted-foreground">
          {t("Showing the start of the file.", { note: "object preview" })}
        </p>
      ) : null}
    </div>
  );
}

/** The panel of a file the browser does not show: glyph, name, actions. */
function FilePanel({
  name,
  fileName,
  contentType,
  fileSize,
  description,
  objectKey,
  download,
  actions,
}: {
  name: string;
  fileName: string;
  contentType: string | undefined;
  fileSize: number | null | undefined;
  description: ReactNode;
  objectKey: string | null;
  download: AnyDownloadReturn | undefined;
  actions?: ReactNode;
}) {
  const formatFileSize = useFormatFileSize();
  const size = fileSize == null ? null : formatFileSize(fileSize);
  return (
    <Empty data-slot="object-preview-panel" className="border-0">
      <EmptyHeader>
        <EmptyMedia className="size-20">
          <FileTypeGlyph fileName={fileName} contentType={contentType} />
        </EmptyMedia>
        <EmptyTitle className="max-w-full [overflow-wrap:anywhere]" dir="auto">
          {name}
        </EmptyTitle>
        <EmptyDescription className="text-dimah-s3-muted-foreground">
          {size}
          {size != null && description != null ? " · " : null}
          {description}
        </EmptyDescription>
      </EmptyHeader>
      {actions != null || (download && objectKey) ? (
        <EmptyContent className="flex-row flex-wrap justify-center">
          {actions}
          {download && objectKey ? (
            <DownloadTrigger
              objectKey={objectKey}
              fileName={fileName}
              fileSize={fileSize}
            />
          ) : null}
        </EmptyContent>
      ) : null}
    </Empty>
  );
}

/** A link that opens `url` in a new tab, styled as a button. */
export function OpenInNewTab({
  url,
  className,
  iconOnly = false,
}: {
  url: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const t = useTranslations();
  const label = t("Open in new tab", { note: "object preview" });
  return (
    <a
      data-slot="object-preview-open"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={iconOnly ? label : undefined}
      className={cn(
        buttonVariants({
          variant: iconOnly ? "ghost" : "outline",
          size: iconOnly ? "icon-sm" : "default",
        }),
        className,
      )}
    >
      <ExternalLinkIcon data-icon="inline-start" />
      {iconOnly ? null : label}
    </a>
  );
}

/** Where the media element reads, and how it recovers from an expired URL. */
type PinnedSource = {
  objectKey: string | null;
  url: string | null;
  /** `waiting` while a new URL is signed after a failure. */
  retry: "none" | "waiting" | "done";
  failed: boolean;
};

/**
 * The URL the element opened with. A refresh before expiry would reload
 * it, so the element keeps its URL until it fails; then, for a URL that
 * expires, it is signed again once, and a video or audio track goes on from
 * where it was.
 */
function usePreviewSource(preview: UseObjectPreviewReturn) {
  const { objectKey, url, expiresAt, refresh } = preview;
  const [pin, setPin] = useState<PinnedSource>({
    objectKey,
    url,
    retry: "none",
    failed: false,
  });
  const resumeRef = useRef<{
    objectKey: string | null;
    time: number;
    playing: boolean;
  } | null>(null);

  let current = pin;
  if (pin.objectKey !== objectKey) {
    current = { objectKey, url, retry: "none", failed: false };
  } else if (pin.url === null && url !== null) {
    current = { ...pin, url };
  } else if (pin.retry === "waiting" && url !== null && url !== pin.url) {
    current = { ...pin, url, retry: "done" };
  }
  if (current !== pin) setPin(current);

  const fail = () => {
    if (current.retry === "none" && expiresAt !== null) {
      setPin({ ...current, retry: "waiting" });
      refresh();
    } else {
      setPin({ ...current, failed: true });
    }
  };

  return {
    src: current.url,
    failed: current.failed,
    fail,
    failMedia(event: { currentTarget: HTMLMediaElement }) {
      const media = event.currentTarget;
      if (current.retry === "none") {
        resumeRef.current = {
          objectKey: current.objectKey,
          time: media.currentTime,
          playing: !media.paused,
        };
      }
      fail();
    },
    resumeMedia(event: { currentTarget: HTMLMediaElement }) {
      const at = resumeRef.current;
      resumeRef.current = null;
      // Only the track that failed goes on, not the next file's.
      if (at?.objectKey !== current.objectKey) return;
      const media = event.currentTarget;
      media.currentTime = at.time;
      if (at.playing) void media.play().catch(() => {});
    },
  };
}

const subscribeNever = () => () => {};

/**
 * `navigator.pdfViewerEnabled`: whether the browser shows a PDF inline.
 * Browsers without the property are taken to have a viewer.
 */
function usePdfViewer(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () =>
      (navigator as { pdfViewerEnabled?: boolean }).pdfViewerEnabled !== false,
    () => true,
  );
}
