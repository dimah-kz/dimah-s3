import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  isS3ErrorCode,
  s3Error,
  type DownloadPresignResponse,
} from "@dimah-s3/core";
import {
  useObjectPreview,
  type UseObjectPreviewOptions,
} from "./use-object-preview";
import { fakeS3Api } from "@/test/api";
import { renderHook } from "@/test/render-hook";

/** Lets pending promises and due timers run, then advances the clock by `ms`. */
async function advance(ms = 0) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

type Signed = Pick<DownloadPresignResponse, "disposition" | "contentType">;

/**
 * A fake api whose presigns return `https://s3.test/<key>?v=<call>`, valid
 * for ten minutes, with the disposition and type `sign` gives the key.
 */
function signingApi(sign: (key: string) => Signed) {
  let calls = 0;
  return fakeS3Api({
    download: vi.fn(async (payload): Promise<DownloadPresignResponse> => ({
      key: payload.key,
      bucket: "bucket",
      url: `https://s3.test/${payload.key}?v=${++calls}`,
      mode: "presign",
      expiresIn: 600,
      ...sign(payload.key),
    })),
  });
}

function renderPreview(initial: UseObjectPreviewOptions) {
  let options = initial;
  const hook = renderHook(() => useObjectPreview(options));
  return {
    hook,
    rerender(next: Partial<UseObjectPreviewOptions>) {
      options = { ...options, ...next };
      hook.rerender();
    },
  };
}

function stubFetch(implementation: () => Promise<Response>) {
  const fetchMock = vi.fn(implementation);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-01-01T00:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useObjectPreview", () => {
  it("is idle without a key", async () => {
    const api = signingApi(() => ({ disposition: "inline" }));
    const { hook } = renderPreview({ api, route: "files", objectKey: null });
    await advance();

    expect(api.download).not.toHaveBeenCalled();
    expect(hook.current).toMatchObject({
      objectKey: null,
      status: "idle",
      kind: null,
      url: null,
    });
    hook.unmount();
  });

  it("signs an inline URL and previews the type the server reports", async () => {
    const api = signingApi(() => ({
      disposition: "inline",
      contentType: "image/png",
    }));
    const { hook } = renderPreview({
      api,
      route: "files",
      objectKey: "files/avatar",
    });
    expect(hook.current).toMatchObject({ status: "loading", kind: null });

    await advance();

    expect(api.download).toHaveBeenCalledExactlyOnceWith({
      route: "files",
      key: "files/avatar",
      name: undefined,
      disposition: "inline",
    });
    expect(hook.current).toMatchObject({
      objectKey: "files/avatar",
      status: "ready",
      kind: "image",
      url: "https://s3.test/files/avatar?v=1",
      disposition: "inline",
      contentType: "image/png",
      expiresAt: Date.now() + 600_000,
      text: null,
      error: null,
    });
    hook.unmount();
  });

  it("has no preview when the server signs an attachment", async () => {
    const api = signingApi(() => ({
      disposition: "attachment",
      contentType: "image/svg+xml",
    }));
    const { hook } = renderPreview({
      api,
      route: "files",
      objectKey: "files/logo.svg",
    });
    await advance();

    expect(hook.current).toMatchObject({
      status: "ready",
      kind: null,
      disposition: "attachment",
      contentType: "image/svg+xml",
    });
    hook.unmount();
  });

  it("signs nothing for a known type that has no preview", async () => {
    const api = signingApi(() => ({ disposition: "inline" }));
    const { hook } = renderPreview({
      api,
      route: "files",
      objectKey: "files/archive",
      contentType: "application/zip",
    });
    await advance();

    expect(api.download).not.toHaveBeenCalled();
    expect(hook.current).toMatchObject({
      status: "ready",
      kind: null,
      url: null,
      contentType: "application/zip",
    });
    hook.unmount();
  });

  it("types the object from its key's file name", async () => {
    const api = signingApi(() => ({ disposition: "inline" }));
    const { hook } = renderPreview({
      api,
      route: "files",
      objectKey: "files/2026/clip.mp4",
      kinds: ["image"],
    });
    await advance();

    expect(api.download).not.toHaveBeenCalled();
    expect(hook.current).toMatchObject({
      status: "ready",
      kind: null,
      contentType: "video/mp4",
    });
    hook.unmount();
  });

  it("signs nothing for a known kind left out of kinds", async () => {
    const api = signingApi(() => ({ disposition: "inline" }));
    const { hook } = renderPreview({
      api,
      route: "files",
      objectKey: "files/clip",
      fileName: "clip.mp4",
      kinds: ["image", "pdf"],
    });
    await advance();

    expect(api.download).not.toHaveBeenCalled();
    expect(hook.current).toMatchObject({ status: "ready", kind: null });
    hook.unmount();
  });

  it("has no preview when the server's type is left out of kinds", async () => {
    const api = signingApi(() => ({
      disposition: "inline",
      contentType: "video/mp4",
    }));
    const { hook } = renderPreview({
      api,
      route: "files",
      objectKey: "files/clip",
      kinds: ["image"],
    });
    await advance();

    expect(api.download).toHaveBeenCalledOnce();
    expect(hook.current).toMatchObject({ status: "ready", kind: null });
    hook.unmount();
  });

  it("falls back to the given type when the server sends none", async () => {
    const api = signingApi(() => ({ disposition: "inline" }));
    const { hook } = renderPreview({
      api,
      route: "files",
      objectKey: "files/a",
      fileName: "plan.pdf",
    });
    await advance();

    expect(hook.current).toMatchObject({
      status: "ready",
      kind: "pdf",
      contentType: "application/pdf",
    });
    hook.unmount();
  });

  it("reports a failed presign", async () => {
    const api = fakeS3Api({
      download: vi.fn(async () => {
        throw s3Error("FORBIDDEN");
      }),
    });
    const { hook } = renderPreview({ api, route: "files", objectKey: "a.png" });
    await advance();

    expect(hook.current.status).toBe("error");
    expect(isS3ErrorCode(hook.current.error, "FORBIDDEN")).toBe(true);
    hook.unmount();
  });

  describe("text", () => {
    const textApi = () =>
      signingApi(() => ({
        disposition: "inline",
        contentType: "text/plain; charset=utf-8",
      }));

    it("reads the start of a text object once", async () => {
      const fetchMock = stubFetch(async () => new Response("hello"));
      const api = textApi();
      const { hook } = renderPreview({
        api,
        route: "files",
        objectKey: "notes.txt",
        maxTextBytes: 1024,
      });
      await advance();

      expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
        "https://s3.test/notes.txt?v=1",
        { headers: { Range: "bytes=0-1024" }, signal: expect.any(AbortSignal) },
      );
      expect(hook.current).toMatchObject({
        status: "ready",
        kind: "text",
        contentType: "text/plain",
        text: { value: "hello", truncated: false },
      });

      // The URL refreshes before it expires; the text is not read again.
      await advance(9 * 60_000);
      expect(api.download).toHaveBeenCalledTimes(2);
      expect(hook.current.url).toBe("https://s3.test/notes.txt?v=2");
      expect(fetchMock).toHaveBeenCalledOnce();
      expect(hook.current.text).toEqual({ value: "hello", truncated: false });
      hook.unmount();
    });

    it("reports a failed read and reads again on refresh", async () => {
      const fetchMock = stubFetch(
        async () => new Response("expired", { status: 403 }),
      );
      const api = textApi();
      const { hook } = renderPreview({
        api,
        route: "files",
        objectKey: "notes.txt",
      });
      await advance();

      expect(hook.current.status).toBe("error");
      expect(isS3ErrorCode(hook.current.error, "DOWNLOAD_FAILED")).toBe(true);

      fetchMock.mockImplementation(async () => new Response("fresh"));
      act(() => hook.current.refresh());
      await advance();

      // The URL is kept fresh, so only the text is read again.
      expect(api.download).toHaveBeenCalledOnce();
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(hook.current).toMatchObject({
        status: "ready",
        kind: "text",
        text: { value: "fresh", truncated: false },
        error: null,
      });
      hook.unmount();
    });

    it("signs again on refresh for another kind", async () => {
      const api = signingApi(() => ({
        disposition: "inline",
        contentType: "video/mp4",
      }));
      const { hook } = renderPreview({ api, route: "files", objectKey: "a" });
      await advance();

      act(() => hook.current.refresh());
      await advance();

      expect(api.download).toHaveBeenCalledTimes(2);
      expect(hook.current).toMatchObject({
        status: "ready",
        kind: "video",
        url: "https://s3.test/a?v=2",
      });
      hook.unmount();
    });

    it("does not read text for another kind", async () => {
      const fetchMock = stubFetch(async () => new Response(""));
      const api = signingApi(() => ({
        disposition: "inline",
        contentType: "image/png",
      }));
      const { hook } = renderPreview({ api, route: "files", objectKey: "a" });
      await advance();

      expect(fetchMock).not.toHaveBeenCalled();
      hook.unmount();
    });
  });
});
