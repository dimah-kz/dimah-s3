"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import type { S3Api, S3RouteName } from "@dimah-s3/core";
import {
  useFormatFileSize,
  useFormatNumber,
  useObjectPreview,
  type AnyDownloadReturn,
  type ObjectPreviewKind,
  type UseObjectPreviewReturn,
} from "@dimah-s3/react";
import { useTranslations } from "@fuma-translate/react";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Download } from "@/components/dimah-s3/download/download";
import { DownloadTrigger } from "@/components/dimah-s3/download/download-trigger";
import {
  ObjectPreviewFrame,
  OpenInNewTab,
  previewName,
} from "@/components/dimah-s3/preview/object-preview-frame";
import { isFieldTarget } from "@/lib/is-field-target";

/** The stored object an {@link ObjectPreviewDialog} shows. */
export type ObjectPreviewFile = {
  /** Stored object key. */
  objectKey: string;
  /**
   * The name Download saves, and the one the type is read from when the
   * object has none. Defaults to the key's file name.
   */
  fileName?: string;
  /**
   * The dialog's title and the preview's accessible name, when it is not
   * the file name, such as "Site plan" for `site-plan.pdf`. Defaults to
   * `fileName`.
   */
  title?: string;
  /** The object's type when you know it. A type with no preview signs nothing. */
  contentType?: string | null;
  /** Size in bytes, shown under the title. */
  fileSize?: number | null;
};

/** Props for {@link ObjectPreviewDialog}. */
export type ObjectPreviewDialogProps = {
  /** Named server route that presigns the GET. */
  route: S3RouteName;
  /** Optional when an `<S3Provider>` is in the tree. */
  api?: S3Api;
  /** The object to show. The dialog is open while it is set. */
  file: ObjectPreviewFile | null;
  /** Called with `false` when the dialog asks to close. Clear `file` then. */
  onOpenChange: (open: boolean) => void;
  /** A `useDownload` or `useFetchDownload` return. Adds Download to the header. */
  download?: AnyDownloadReturn;
  /**
   * Shows the file before this one. With `onNext` or `position`, the header
   * gets Previous and Next, and the arrow keys move between files; one
   * left out is disabled.
   */
  onPrevious?: () => void;
  /** Shows the file after this one. */
  onNext?: () => void;
  /** Where the file sits among the files the dialog moves through, from 0. */
  position?: { index: number; count: number };
  /** Kinds to preview. Any other kind shows the file panel. @default every kind */
  kinds?: readonly ObjectPreviewKind[];
  /** Most bytes read from a text object. @default 262144 (256 KiB) */
  maxTextBytes?: number;
  /** Your own view for some objects. Return `undefined` to keep the built-in view. */
  render?: (preview: UseObjectPreviewReturn) => ReactNode | undefined;
  /** More header controls, before Open in new tab and Download. */
  actions?: ReactNode;
  /**
   * Where focus goes when the dialog closes. `null` keeps the default: the
   * element that had focus before it opened.
   */
  finalFocus?: () => HTMLElement | null;
  className?: string;
};

/**
 * A large dialog that previews one stored object with `ObjectPreview`: the
 * file's name and size, Open in new tab while the URL opens in the
 * browser, Download for the hook you pass, and Previous and Next for a
 * set of files.
 *
 * Pass `file` to open it, and clear it in `onOpenChange`. It signs the URL
 * only while it is open.
 *
 * @example
 * ```tsx
 * const [file, setFile] = useState<ObjectPreviewFile | null>(null);
 *
 * <ObjectPreviewDialog
 *   route="files"
 *   file={file}
 *   onOpenChange={(open) => !open && setFile(null)}
 *   download={download}
 * />
 * ```
 */
export function ObjectPreviewDialog({
  route,
  api,
  file,
  onOpenChange,
  download,
  onPrevious,
  onNext,
  position,
  kinds,
  maxTextBytes,
  render,
  actions,
  finalFocus,
  className,
}: ObjectPreviewDialogProps) {
  // Keep the file on screen while the dialog animates out.
  const [shown, setShown] = useState(file);
  if (file !== null && file !== shown) setShown(file);
  const current = file ?? shown;
  const navigates =
    position !== undefined || onPrevious !== undefined || onNext !== undefined;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // Not `defaultPrevented`: a disabled Previous or Next prevents every key.
    if (!navigates) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    // Media controls and fields use the arrow keys themselves.
    const { target } = event;
    if (target instanceof HTMLMediaElement || isFieldTarget(target)) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const go = (event.key === "ArrowRight") !== rtl ? onNext : onPrevious;
    if (!go) return;
    event.preventDefault();
    go();
  }

  return (
    <Dialog open={file !== null} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="object-preview-dialog"
        // A translated Close in the header stands for the stock corner button.
        showCloseButton={false}
        finalFocus={finalFocus ? () => finalFocus() ?? true : undefined}
        onKeyDown={onKeyDown}
        className={cn(
          "flex h-[min(56rem,calc(100dvh-2rem))] flex-col gap-0 overflow-hidden bg-dimah-s3-card p-0 text-dimah-s3-card-foreground ring-dimah-s3-foreground/10 sm:max-w-5xl",
          className,
        )}
      >
        {/* One body for every file, so Previous and Next keep focus. */}
        {current ? (
          <PreviewDialogBody
            route={route}
            api={api}
            file={current}
            download={download}
            navigates={navigates}
            onPrevious={onPrevious}
            onNext={onNext}
            position={position}
            kinds={kinds}
            maxTextBytes={maxTextBytes}
            render={render}
            actions={actions}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

type BodyProps = Pick<
  ObjectPreviewDialogProps,
  | "route"
  | "api"
  | "download"
  | "onPrevious"
  | "onNext"
  | "position"
  | "kinds"
  | "maxTextBytes"
  | "render"
  | "actions"
> & { file: ObjectPreviewFile; navigates: boolean };

/** The header and the preview of one file. Mounted while the dialog is open. */
function PreviewDialogBody({
  route,
  api,
  file,
  download,
  navigates,
  onPrevious,
  onNext,
  position,
  kinds,
  maxTextBytes,
  render,
  actions,
}: BodyProps) {
  const t = useTranslations();
  const formatFileSize = useFormatFileSize();
  const formatNumber = useFormatNumber();
  const { objectKey, fileName, title, contentType, fileSize } = file;
  const preview = useObjectPreview({
    api,
    route,
    objectKey,
    contentType,
    fileName,
    kinds,
    maxTextBytes,
  });
  const savedName = previewName(objectKey, fileName);
  const name = title ?? savedName;
  const size = fileSize == null ? null : formatFileSize(fileSize);
  const place = position
    ? t("{index} of {count}", {
        note: "object preview position",
        variables: {
          index: formatNumber(position.index + 1),
          count: formatNumber(position.count),
        },
      })
    : null;
  const details = [size, place].filter((part) => part != null).join(" · ");
  // An attachment URL would save the file instead of opening it.
  const openUrl = preview.disposition === "inline" ? preview.url : null;

  return (
    <>
      <div
        data-slot="object-preview-dialog-header"
        className="flex items-center gap-2 border-b border-dimah-s3-border py-2 ps-4 pe-2"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <DialogTitle className="truncate" dir="auto">
            {name}
          </DialogTitle>
          {details ? (
            <DialogDescription className="truncate text-xs text-dimah-s3-muted-foreground">
              {details}
            </DialogDescription>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {navigates ? (
            <>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={!onPrevious}
                focusableWhenDisabled
                onClick={onPrevious}
                aria-label={t("Previous file", { note: "object preview" })}
              >
                <ChevronLeftIcon className="rtl:rotate-180" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={!onNext}
                focusableWhenDisabled
                onClick={onNext}
                aria-label={t("Next file", { note: "object preview" })}
              >
                <ChevronRightIcon className="rtl:rotate-180" />
              </Button>
            </>
          ) : null}
          {actions}
          {openUrl ? <OpenInNewTab url={openUrl} iconOnly /> : null}
          {download ? (
            <Download download={download}>
              <DownloadTrigger
                objectKey={objectKey}
                fileName={savedName}
                fileSize={fileSize}
                variant="ghost"
                size="icon-sm"
                aria-label={t("Download {name}", {
                  note: "attachment action",
                  variables: { name },
                })}
              />
            </Download>
          ) : null}
          <DialogClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("Close", { note: "dialog button" })}
              />
            }
          >
            <XIcon />
          </DialogClose>
        </div>
      </div>
      <ObjectPreviewFrame
        preview={preview}
        name={name}
        fileName={savedName}
        contentType={contentType}
        fileSize={fileSize}
        download={download}
        render={render}
        className="flex-1 bg-dimah-s3-muted/40"
      />
    </>
  );
}
