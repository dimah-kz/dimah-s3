import { getDemoFileByObjectUrl } from "@/lib/demo/client-object-store";
import { fakeDownloadResponse } from "@/lib/demo/fake-download";
import { throttleByteStream } from "@/lib/demo/throttle";

let installed = false;

function requestUrl(input: RequestInfo | URL) {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

function requestSignal(input: RequestInfo | URL, init?: RequestInit) {
  if (init?.signal) return init.signal;
  if (typeof input !== "string" && !(input instanceof URL)) return input.signal;
  return undefined;
}

function safeFileName(name: string) {
  return name.replaceAll(/[^\w.\-() ]+/g, "_");
}

function throttledFileResponse(file: File, signal?: AbortSignal) {
  const stream = throttleByteStream(
    file.size,
    async (start, size) => {
      const buf = await file.slice(start, start + size).arrayBuffer();
      return new Uint8Array(buf);
    },
    signal,
  );

  return new Response(stream, {
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      "Content-Length": String(file.size),
      "Content-Disposition": `attachment; filename="${safeFileName(file.name)}"`,
    },
  });
}

/**
 * Answers demo downloads in the browser, paced so progress UI is visible:
 * remembered demo files from their bytes, and made-up downloads with zero
 * bytes of their size. Neither request reaches the server.
 */
export function installDemoDownloadThrottle() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = requestUrl(input);
    const signal = requestSignal(input, init);
    const file = getDemoFileByObjectUrl(url);
    if (file) return throttledFileResponse(file, signal);
    return fakeDownloadResponse(url, signal) ?? originalFetch(input, init);
  };
}
