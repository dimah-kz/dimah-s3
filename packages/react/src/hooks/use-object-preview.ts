"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  effectiveContentType,
  fileNameFromKey,
  type APIError,
  type ContentDispositionType,
  type S3Api,
  type S3RouteName,
} from "@dimah-s3/core";
import {
  OBJECT_PREVIEW_KINDS,
  resolvePreviewKind,
  type ObjectPreviewKind,
} from "@/helpers/preview-kind";
import { toClientError } from "@/internal/client-error";
import { useLiveRef } from "@/internal/hooks";
import { readTextPreview } from "@/internal/read-text-preview";
import { useObjectUrl } from "./use-object-url";

/** Bytes of a text object read by default: 256 KiB. */
const DEFAULT_MAX_TEXT_BYTES = 256 * 1024;

export type UseObjectPreviewOptions = {
  /** S3Api. Optional when an `<S3Provider>` is present in the tree. */
  api?: S3Api;
  /** Named server route that presigns the GET (`dimahS3({ routes })`). */
  route: S3RouteName;
  /** Stored object key. `null`, `undefined` or `""` shows nothing. */
  objectKey?: string | null;
  /**
   * The object's type when you know it, such as a listed object's
   * `contentType`. With a type that has no preview in `kinds`, nothing is
   * signed. The type the server reports wins once the URL is signed.
   */
  contentType?: string | null;
  /**
   * Gives the type when neither the server nor `contentType` does. It is
   * not sent: the URL carries the stored name. @default the key's file name
   */
  fileName?: string | null;
  /**
   * Kinds to preview. An object of any other kind is `ready` with
   * `kind: null`, and is not read. @default every kind
   */
  kinds?: readonly ObjectPreviewKind[];
  /** Most bytes read from a text object. @default 262144 (256 KiB) */
  maxTextBytes?: number;
};

/**
 * - `idle`: no key.
 * - `loading`: the URL is signing, or a text object is reading.
 * - `ready`: done. `kind` says how to show the object, `null` for none.
 * - `error`: signing or reading failed. See `error`.
 */
export type ObjectPreviewStatus = "idle" | "loading" | "ready" | "error";

/** The start of a text object, decoded. */
export type ObjectPreviewText = {
  value: string;
  /** `true` when the object is longer than the bytes that were read. */
  truncated: boolean;
};

export type UseObjectPreviewReturn = {
  /** The key this state belongs to, or `null` when there is no key. */
  objectKey: string | null;
  status: ObjectPreviewStatus;
  /**
   * How to show the object once `ready`, or `null` when it has no preview:
   * its type is not one the browser shows, it is not in `kinds`, or the
   * route's `inlineTypes` keeps it from opening in the browser.
   */
  kind: ObjectPreviewKind | null;
  /** Inline URL from `useObjectUrl`. `null` when nothing was signed. */
  url: string | null;
  /** When `url` stops working (ms since epoch). `null` for proxy URLs. */
  expiresAt: number | null;
  /** The disposition `url` carries. `null` when nothing was signed. */
  disposition: ContentDispositionType | null;
  /** The object's type, without parameters, when anything gives one. */
  contentType: string | null;
  /** The start of a text object, once read. `null` for any other kind. */
  text: ObjectPreviewText | null;
  /** Why `status` is `error`, else `null`. */
  error: APIError | null;
  /**
   * Tries again: reads a text object again from its URL, which is kept
   * fresh, and signs the URL again for any other object, such as one
   * whose image or video failed to load.
   */
  refresh: () => void;
};

type TextState = {
  id: string;
  text: ObjectPreviewText | null;
  error: APIError | null;
};

/**
 * What a stored object shows in the browser, and the URL to show it from.
 *
 * It signs an inline URL with {@link useObjectUrl}, so a thumbnail of the
 * same object shares the URL and the browser cache. The server decides
 * whether the object may open in the browser (the route's `inlineTypes`)
 * and reports its type; `kind` follows both. A text object is read with
 * one ranged GET of at most `maxTextBytes`, which in presign mode needs
 * `GET` in the bucket's CORS rules. With a `contentType` or `fileName`
 * that already rules out a preview, nothing is signed or read.
 *
 * @example
 * ```tsx
 * const preview = useObjectPreview({ route: "files", objectKey: file.key });
 * if (preview.kind === "image") return <img src={preview.url!} alt="" />;
 * ```
 */
export function useObjectPreview(
  options: UseObjectPreviewOptions,
): UseObjectPreviewReturn {
  const {
    api,
    route,
    contentType: knownType,
    maxTextBytes = DEFAULT_MAX_TEXT_BYTES,
  } = options;
  const objectKey = options.objectKey || null;
  const fileName =
    options.fileName ?? (objectKey ? fileNameFromKey(objectKey) : undefined);
  const kindList = (options.kinds ?? OBJECT_PREVIEW_KINDS).join(",");
  const allowed = useCallback(
    (kind: ObjectPreviewKind | null): kind is ObjectPreviewKind =>
      kind !== null && kindList.split(",").includes(kind),
    [kindList],
  );

  // A type the caller knows that has no preview: nothing to sign.
  const clientType = effectiveContentType(
    knownType ?? undefined,
    fileName ?? undefined,
  );
  const skip =
    clientType !== undefined &&
    !allowed(resolvePreviewKind({ contentType: clientType }));
  const signed = useObjectUrl({
    api,
    route,
    objectKey: skip ? null : objectKey,
  });

  const contentType =
    effectiveContentType(
      signed.contentType ?? knownType ?? undefined,
      fileName ?? undefined,
    ) ?? null;
  const resolved =
    signed.url !== null && signed.disposition === "inline"
      ? resolvePreviewKind({ contentType })
      : null;
  const kind = allowed(resolved) ? resolved : null;

  // Read once per object and refresh. A URL refreshed before it expires
  // shows the same bytes, so it does not read again.
  const [textVersion, setTextVersion] = useState(0);
  const textId =
    kind === "text" && objectKey !== null
      ? JSON.stringify([route, objectKey, maxTextBytes, textVersion])
      : null;
  const urlRef = useLiveRef(signed.url);
  const [textState, setTextState] = useState<TextState | null>(null);
  const read = textState !== null && textState.id === textId ? textState : null;
  const settled = read !== null;
  // A refresh keeps the old URL while it signs: read from the new one.
  const waiting = signed.isLoading || signed.url === null;
  const readsText = textId !== null && signed.url !== null;
  useEffect(() => {
    const url = urlRef.current;
    if (textId === null || settled || waiting || url === null) return;
    const controller = new AbortController();
    readTextPreview(url, maxTextBytes, controller.signal).then(
      (text) => setTextState({ id: textId, text, error: null }),
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setTextState({ id: textId, text: null, error: toClientError(error) });
      },
    );
    return () => controller.abort();
  }, [maxTextBytes, settled, textId, urlRef, waiting]);

  const refreshUrl = signed.refresh;
  const readsTextRef = useLiveRef(readsText);
  const refresh = useCallback(() => {
    if (readsTextRef.current) setTextVersion((version) => version + 1);
    else refreshUrl();
  }, [readsTextRef, refreshUrl]);

  let status: ObjectPreviewStatus;
  let error: APIError | null = null;
  if (objectKey === null) status = "idle";
  else if (skip) status = "ready";
  else if (signed.url === null) {
    error = signed.error;
    status = error ? "error" : "loading";
  } else if (kind === "text") {
    error = read?.error ?? null;
    status = error ? "error" : read?.text ? "ready" : "loading";
  } else status = "ready";

  const url = signed.url;
  const expiresAt = signed.expiresAt;
  const disposition = signed.disposition;
  const text = kind === "text" ? (read?.text ?? null) : null;
  return useMemo(
    () => ({
      objectKey,
      status,
      kind: status === "ready" ? kind : null,
      url,
      expiresAt,
      disposition,
      contentType,
      text,
      error,
      refresh,
    }),
    [
      objectKey,
      status,
      kind,
      url,
      expiresAt,
      disposition,
      contentType,
      text,
      error,
      refresh,
    ],
  );
}
