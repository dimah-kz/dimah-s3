import { effectiveContentType } from "@dimah-s3/core";

/** How a stored object is shown in the browser without downloading it. */
export type ObjectPreviewKind = "image" | "video" | "audio" | "pdf" | "text";

/** Every {@link ObjectPreviewKind}, in the order the docs list them. */
export const OBJECT_PREVIEW_KINDS: readonly ObjectPreviewKind[] = [
  "image",
  "video",
  "audio",
  "pdf",
  "text",
];

/** Input for {@link resolvePreviewKind}. */
export type ResolvePreviewKindInput = {
  /** MIME type, such as the stored `Content-Type`. Parameters are ignored. */
  contentType?: string | null;
  /**
   * Gives the type when `contentType` is missing, empty, or
   * `application/octet-stream`, the way the server types such an object.
   */
  fileName?: string | null;
};

/**
 * How an object of this type previews, or `null` when the browser cannot
 * show it: `image/*`, `video/*`, `audio/*`, `application/pdf`, and text
 * (`text/*`, JSON). It reads the type only: whether the object may open in
 * the browser is the server's call, through the route's `inlineTypes`.
 */
export function resolvePreviewKind(
  input: ResolvePreviewKindInput,
): ObjectPreviewKind | null {
  const type = effectiveContentType(
    input.contentType ?? undefined,
    input.fileName ?? undefined,
  );
  if (!type) return null;
  if (type === "application/pdf") return "pdf";
  if (type === "application/json" || type.endsWith("+json")) return "text";
  const [group] = type.split("/", 1);
  switch (group) {
    case "image":
      return "image";
    case "video":
      return "video";
    case "audio":
      return "audio";
    case "text":
      return "text";
    default:
      return null;
  }
}
