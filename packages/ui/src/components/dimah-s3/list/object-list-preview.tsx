"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import type { AnyDownloadReturn, ObjectListEntry } from "@dimah-s3/react";
import { fileNameOf, objectKeyOf } from "@dimah-s3/react/engine";
import type {
  ObjectListEntryStore,
  ObjectListPreview,
} from "@/components/dimah-s3/list/object-list-context";
import {
  ObjectPreviewDialog,
  type ObjectPreviewFile,
} from "@/components/dimah-s3/preview/object-preview-dialog";

/**
 * The list's preview dialog. It shows the loaded file whose entry key is
 * `previewKey`, moves through the loaded files in their order, and on close
 * gives focus and the tab stop to the row of the file it showed last.
 */
export function ObjectListPreviewDialog<TItem>({
  preview,
  entries,
  previewKey,
  onPreview,
  download,
  frameRef,
  store,
}: {
  preview: ObjectListPreview;
  entries: readonly ObjectListEntry<TItem>[];
  previewKey: string | null;
  onPreview: (key: string | null) => void;
  download: AnyDownloadReturn | undefined;
  frameRef: RefObject<HTMLElement | null>;
  store: ObjectListEntryStore;
}) {
  const files = useMemo(
    () => entries.filter((entry) => entry.kind === "file"),
    [entries],
  );
  const index =
    previewKey == null
      ? -1
      : files.findIndex((entry) => entry.key === previewKey);
  const entry = index >= 0 ? files[index] : undefined;
  // Focus goes back to this row on close, after `previewKey` is cleared.
  const shownKeyRef = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (entry) shownKeyRef.current = entry.key;
  });

  const file = useMemo<ObjectPreviewFile | null>(
    () =>
      entry
        ? {
            objectKey: objectKeyOf(entry),
            title: entry.file.name,
            fileName: fileNameOf(entry),
            contentType: entry.file.contentType,
            fileSize: entry.file.size,
          }
        : null,
    [entry],
  );
  const previous = index > 0 ? files[index - 1] : undefined;
  const next = index >= 0 ? files[index + 1] : undefined;

  return (
    <ObjectPreviewDialog
      route={preview.route}
      api={preview.api}
      kinds={preview.kinds}
      maxTextBytes={preview.maxTextBytes}
      render={preview.render}
      file={file}
      onOpenChange={(open) => {
        if (!open) onPreview(null);
      }}
      download={download}
      onPrevious={previous ? () => onPreview(previous.key) : undefined}
      onNext={next ? () => onPreview(next.key) : undefined}
      position={index >= 0 ? { index, count: files.length } : undefined}
      finalFocus={() => {
        const key = shownKeyRef.current;
        if (key == null) return null;
        const trigger = frameRef.current?.querySelector<HTMLElement>(
          `[data-slot="object-list-entry-trigger"][data-entry-key="${CSS.escape(key)}"]`,
        );
        if (!trigger) return null;
        store.set({ tabStop: key });
        return trigger;
      }}
    />
  );
}
