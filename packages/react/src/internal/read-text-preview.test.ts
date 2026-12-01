import { afterEach, describe, expect, it, vi } from "vitest";
import { isS3ErrorCode } from "@dimah-s3/core";
import { readTextPreview } from "./read-text-preview";

const URL = "https://s3.test/notes.txt";

function stubFetch(
  implementation: (url: string, init: RequestInit) => unknown,
) {
  const fetchMock = vi.fn(implementation);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

/** A response whose body arrives in the given chunks. */
function chunked(chunks: Uint8Array[], init: ResponseInit) {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
  return new Response(stream, init);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("readTextPreview", () => {
  it("asks for one byte more than the limit", async () => {
    const fetchMock = stubFetch(async () => new Response("hello"));

    await expect(
      readTextPreview(URL, 10, new AbortController().signal),
    ).resolves.toEqual({ value: "hello", truncated: false });
    expect(fetchMock).toHaveBeenCalledWith(URL, {
      headers: { Range: "bytes=0-10" },
      signal: expect.any(AbortSignal),
    });
  });

  it("truncates a longer object to the limit", async () => {
    stubFetch(async () => new Response("abcdefg", { status: 206 }));

    await expect(
      readTextPreview(URL, 4, new AbortController().signal),
    ).resolves.toEqual({ value: "abcd", truncated: true });
  });

  it("stops reading a server that ignores the range", async () => {
    const encoder = new TextEncoder();
    const response = chunked(
      [encoder.encode("abc"), encoder.encode("def"), encoder.encode("ghi")],
      { status: 200 },
    );
    stubFetch(async () => response);

    await expect(
      readTextPreview(URL, 4, new AbortController().signal),
    ).resolves.toEqual({ value: "abcd", truncated: true });
  });

  it("never splits a character at the cut", async () => {
    // "سلام" is 8 bytes in UTF-8; 5 bytes end inside the third letter.
    stubFetch(async () => new Response("سلام", { status: 206 }));

    await expect(
      readTextPreview(URL, 5, new AbortController().signal),
    ).resolves.toEqual({ value: "سل", truncated: true });
  });

  it("decodes the charset of the Content-Type", async () => {
    stubFetch(
      async () =>
        new Response(new Uint8Array([0x63, 0x61, 0x66, 0xe9]), {
          headers: { "Content-Type": "text/plain; charset=ISO-8859-1" },
        }),
    );

    await expect(
      readTextPreview(URL, 100, new AbortController().signal),
    ).resolves.toEqual({ value: "café", truncated: false });
  });

  it("falls back to UTF-8 for an unknown charset", async () => {
    stubFetch(
      async () =>
        new Response("ok", {
          headers: { "Content-Type": "text/plain; charset=nope" },
        }),
    );

    await expect(
      readTextPreview(URL, 100, new AbortController().signal),
    ).resolves.toEqual({ value: "ok", truncated: false });
  });

  it("reads an empty object that answers the range with 416", async () => {
    stubFetch(async () => new Response(null, { status: 416 }));

    await expect(
      readTextPreview(URL, 100, new AbortController().signal),
    ).resolves.toEqual({ value: "", truncated: false });
  });

  it("fails with DOWNLOAD_FAILED on another status", async () => {
    stubFetch(async () => new Response("denied", { status: 403 }));

    const error = await readTextPreview(
      URL,
      100,
      new AbortController().signal,
    ).catch((caught: unknown) => caught);
    expect(isS3ErrorCode(error, "DOWNLOAD_FAILED")).toBe(true);
    expect(error).toMatchObject({ statusCode: 403, params: { status: 403 } });
  });

  it("fails with NETWORK_ERROR when the request fails", async () => {
    stubFetch(async () => {
      throw new TypeError("Failed to fetch");
    });

    const error = await readTextPreview(
      URL,
      100,
      new AbortController().signal,
    ).catch((caught: unknown) => caught);
    expect(isS3ErrorCode(error, "NETWORK_ERROR")).toBe(true);
  });

  it("rejects with the abort reason", async () => {
    const controller = new AbortController();
    stubFetch(async () => {
      controller.abort();
      throw new DOMException("aborted", "AbortError");
    });

    await expect(readTextPreview(URL, 100, controller.signal)).rejects.toBe(
      controller.signal.reason,
    );
  });
});
