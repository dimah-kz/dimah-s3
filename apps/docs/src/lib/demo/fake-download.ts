import { throttleByteStream } from "@/lib/demo/throttle";

/** Where the made-up downloads live. No file is served there. */
const PATH = "/demo/fake-download";
/** The most bytes one made-up download streams. */
const MAX_BYTES = 75 * 1024 * 1024;

/**
 * The URL of a download the browser makes up: zero bytes of a file's size,
 * so a demo shows progress for a large file the docs do not store.
 * `installDemoDownloadThrottle` answers `fetch` calls to it, and no request
 * leaves the browser. A page navigation to it finds nothing.
 */
export function fakeDownloadUrl(bytes: number, name?: string): string {
  const params = new URLSearchParams({ bytes: String(bytes) });
  if (name) params.set("name", name);
  const origin = globalThis.location?.origin ?? "http://localhost";
  return new URL(`${PATH}?${params}`, origin).href;
}

/** The response for a made-up download URL, else `null`. */
export function fakeDownloadResponse(
  url: string,
  signal?: AbortSignal,
): Response | null {
  let parsed: URL;
  try {
    parsed = new URL(url, globalThis.location?.href);
  } catch {
    return null;
  }
  if (parsed.origin !== globalThis.location?.origin) return null;
  if (parsed.pathname !== PATH) return null;

  const requested = Number(parsed.searchParams.get("bytes"));
  const bytes = Number.isFinite(requested)
    ? Math.min(Math.max(0, Math.floor(requested)), MAX_BYTES)
    : 0;
  const name = parsed.searchParams.get("name") ?? "demo-file.bin";
  return new Response(
    throttleByteStream(bytes, (_start, size) => new Uint8Array(size), signal),
    {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Length": String(bytes),
        "Content-Disposition": `attachment; filename="${safeFileName(name)}"`,
      },
    },
  );
}

function safeFileName(name: string) {
  return name.replaceAll(/[^\w.\-() ]+/g, "_");
}
