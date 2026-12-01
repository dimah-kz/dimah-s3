import { s3Error } from "@dimah-s3/core";
import type { ObjectPreviewText } from "@/hooks/use-object-preview";

/**
 * Reads at most `maxBytes` of a text object at `url` and decodes them with
 * the charset of its `Content-Type`, else UTF-8. One ranged GET asks for
 * one byte more than `maxBytes`, so a longer object shows as `truncated`
 * without parsing `Content-Range`; a server that ignores the range is
 * read only that far. The cut never splits a character.
 *
 * A failed request becomes `NETWORK_ERROR`, a non-2xx response
 * `DOWNLOAD_FAILED` with its status, except `416`, which an empty object
 * answers to a range. Aborting rejects with the signal's reason.
 */
export async function readTextPreview(
  url: string,
  maxBytes: number,
  signal: AbortSignal,
): Promise<ObjectPreviewText> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Range: `bytes=0-${maxBytes}` },
      signal,
    });
  } catch (error) {
    signal.throwIfAborted();
    throw s3Error("NETWORK_ERROR", undefined, { cause: error });
  }
  if (response.status === 416) {
    await response.body?.cancel();
    return { value: "", truncated: false };
  }
  if (!response.ok) {
    await response.body?.cancel();
    const { status } = response;
    throw s3Error("DOWNLOAD_FAILED", { status }, { status });
  }

  const bytes = await readPrefix(response, maxBytes + 1, signal);
  const truncated = bytes.length > maxBytes;
  const decoder = textDecoder(response.headers.get("content-type"));
  // `stream` keeps a character the cut split for a next call that never
  // comes, so it is dropped instead of shown as U+FFFD.
  const value = decoder.decode(bytes.subarray(0, maxBytes), {
    stream: truncated,
  });
  return { value, truncated };
}

/** The first `limit` bytes of the body, then the rest is cancelled. */
async function readPrefix(
  response: Response,
  limit: number,
  signal: AbortSignal,
): Promise<Uint8Array> {
  const reader = response.body?.getReader();
  if (!reader) return new Uint8Array();
  const bytes = new Uint8Array(limit);
  let length = 0;
  try {
    while (length < limit) {
      let chunk: ReadableStreamReadResult<Uint8Array>;
      try {
        chunk = await reader.read();
      } catch (error) {
        signal.throwIfAborted();
        throw s3Error("NETWORK_ERROR", undefined, { cause: error });
      }
      if (chunk.done) break;
      const part = chunk.value.subarray(0, limit - length);
      bytes.set(part, length);
      length += part.length;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return bytes.subarray(0, length);
}

/** A decoder for the `charset` of `contentType`, else UTF-8. */
function textDecoder(contentType: string | null): TextDecoder {
  const charset = /;\s*charset\s*=\s*"?([^";\s]+)/i.exec(
    contentType ?? "",
  )?.[1];
  if (charset) {
    try {
      return new TextDecoder(charset);
    } catch {
      // An unknown label: fall back to UTF-8.
    }
  }
  return new TextDecoder();
}
