"use client";

import type { ComponentProps, ReactNode } from "react";
import type { S3Api, S3RouteName } from "@dimah-s3/core";
import {
  useObjectPreview,
  type AnyDownloadReturn,
  type ObjectPreviewKind,
  type UseObjectPreviewReturn,
} from "@dimah-s3/react";
import {
  ObjectPreviewFrame,
  previewName,
} from "@/components/dimah-s3/preview/object-preview-frame";

/** Props for {@link ObjectPreview}. Other props go to the root `div`. */
export type ObjectPreviewProps = Omit<ComponentProps<"div">, "children"> & {
  /** Named server route that presigns the GET. */
  route: S3RouteName;
  /** Stored object key. `null` shows nothing. */
  objectKey: string | null;
  /** Optional when an `<S3Provider>` is in the tree. */
  api?: S3Api;
  /** Shown name and the image's or frame's accessible name. Defaults to the key's file name. */
  fileName?: string;
  /** The object's type when you know it. A type with no preview signs nothing. */
  contentType?: string | null;
  /** Size in bytes, for the panel of a file without a preview. */
  fileSize?: number | null;
  /** Kinds to preview. Any other kind shows the file panel. @default every kind */
  kinds?: readonly ObjectPreviewKind[];
  /** Most bytes read from a text object. @default 262144 (256 KiB) */
  maxTextBytes?: number;
  /** A `useDownload` or `useFetchDownload` return. Adds Download to the file panel. */
  download?: AnyDownloadReturn;
  /**
   * Your own view for some objects, such as a PDF.js viewer or a code
   * highlighter. Return `undefined` to keep the built-in view.
   */
  render?: (preview: UseObjectPreviewReturn) => ReactNode | undefined;
};

/**
 * What a stored object looks like, without saving it: an image, a video
 * or audio player, the browser's PDF viewer, or the start of a text file.
 * Anything else, and anything the route's `inlineTypes` keeps from opening
 * in the browser, shows a file panel with Download when you pass
 * `download`.
 *
 * It signs an inline URL with `useObjectPreview` once it mounts. A media
 * element keeps the URL it opened with: when that URL expires and the
 * element fails, it is signed again, and a video or audio track goes on
 * from where it was.
 *
 * @example
 * ```tsx
 * <ObjectPreview route="files" objectKey={file.key} fileName={file.name} />
 * ```
 */
export function ObjectPreview({
  route,
  objectKey,
  api,
  fileName,
  contentType,
  fileSize,
  kinds,
  maxTextBytes,
  download,
  render,
  className,
  ...props
}: ObjectPreviewProps) {
  const preview = useObjectPreview({
    api,
    route,
    objectKey,
    contentType,
    fileName,
    kinds,
    maxTextBytes,
  });
  return (
    <ObjectPreviewFrame
      {...props}
      preview={preview}
      name={previewName(objectKey, fileName)}
      contentType={contentType}
      fileSize={fileSize}
      download={download}
      render={render}
      className={className}
    />
  );
}
