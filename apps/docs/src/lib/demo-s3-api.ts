import {
  DEFAULT_INLINE_TYPES,
  resolveInlineDisposition,
  s3Error,
  type RouteCatalogEntry,
  type S3Api,
  type S3RequestOptions,
} from "@dimah-s3/core";
import type { S3ApiUploadTransport } from "@dimah-s3/react/engine";
import {
  forgetDemoFile,
  getDemoFileByObjectUrl,
  getDemoFileUrl,
  rememberDemoFile,
} from "@/lib/demo/client-object-store";
import { fakeDownloadUrl } from "@/lib/demo/fake-download";
import { getDemoSampleFile } from "@/lib/demo/sample-files";
import { simulateDemoUpload } from "@/lib/demo/simulate-upload";

const BUCKET = "demo";
const MAX_FILE_SIZE = 75 * 1024 * 1024;
const MAX_EXPIRES_IN = 3600;
/** How long a demo delete takes, so the pending state is visible. */
const DELETE_DELAY_MS = 1200;

const demoRoute: RouteCatalogEntry = {
  upload: {
    enabled: true,
    fileTypes: ["image/*", "application/pdf", "video/*"],
    maxFileSize: MAX_FILE_SIZE,
    multipart: false,
    checksum: false,
  },
  download: {
    enabled: true,
    maxExpiresIn: MAX_EXPIRES_IN,
    disposition: "attachment",
    // Markdown is plain text, so the demos preview it like `text/plain`.
    inlineTypes: [...DEFAULT_INLINE_TYPES, "text/markdown"],
    mode: "presign",
  },
  delete: { enabled: true },
};

/** The preview demo also takes audio and text, which the other demos refuse. */
const previewRoute: RouteCatalogEntry = {
  ...demoRoute,
  upload: {
    enabled: true,
    fileTypes: [
      "image/*",
      "application/pdf",
      "video/*",
      "audio/*",
      "text/plain",
    ],
    maxFileSize: MAX_FILE_SIZE,
    multipart: false,
    checksum: false,
  },
};

const routes: Record<string, RouteCatalogEntry> = {
  avatar: demoRoute,
  uploads: demoRoute,
  previews: previewRoute,
};

type PendingUpload = {
  key: string;
  name: string;
  size: number;
  type?: string;
  metadata: Record<string, string>;
};

type DemoObject = Omit<PendingUpload, "key">;

const MB = 1024 * 1024;

/**
 * Sizes of the large files the download demos list. The docs do not store
 * them: the browser makes up a download of this size, to match the card.
 */
const SAMPLE_SIZES: Record<string, number> = {
  "uploads/3f1a/quarterly-report.pdf": 8 * MB,
  "uploads/9b2e/brand-assets.zip": 24 * MB,
  "uploads/c47d/launch-video.mp4": 16 * MB,
  "uploads/c47d/avatar.png": 180_000,
  "uploads/5e8b/annual-report-2026.pdf": 18 * MB,
};

/** Upload tickets issued by `upload` and not yet confirmed. */
const tickets = new Map<string, PendingUpload>();
const objects = new Map<string, DemoObject>();
/** Copies of sample files, with the sample key whose bytes each serves. */
const sampleCopies = new Map<string, string>();

/** The key whose bytes `key` serves: a sample's copy serves the sample. */
function bytesKey(key: string): string {
  return sampleCopies.get(key) ?? key;
}

function routeEntry(route: string): RouteCatalogEntry {
  if (!Object.hasOwn(routes, route))
    throw s3Error("ROUTE_NOT_FOUND", { route });
  return routes[route];
}

function demoKey(route: string, name: string) {
  const safe = name.replaceAll(/[^\w.-]+/g, "_") || "file";
  return `${route}/${crypto.randomUUID()}/${safe}`;
}

/** Waits `ms`, or rejects with the abort reason once `signal` aborts. */
async function delay(ms: number, signal?: AbortSignal) {
  signal?.throwIfAborted();
  await new Promise<void>((resolve) => {
    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal?.addEventListener("abort", done, { once: true });
  });
  signal?.throwIfAborted();
}

async function removeDemoKey(key: string, options?: S3RequestOptions) {
  await delay(DELETE_DELAY_MS, options?.signal);
  objects.delete(key);
  sampleCopies.delete(key);
  forgetDemoFile(key);
}

/**
 * Client-side `S3Api` mock for docs demos. File bytes stay in the browser:
 * `upload` issues an in-memory ticket, `uploadTransport` only simulates
 * progress, and `confirm` reads the size and type back from the ticket.
 */
export const demoS3Api: S3Api & Required<S3ApiUploadTransport> = {
  uploadTransport: simulateDemoUpload,

  async upload(payload, options) {
    options?.signal?.throwIfAborted();
    const { upload } = routeEntry(payload.route);
    if (!upload.enabled) {
      throw s3Error("FEATURE_DISABLED", { feature: "upload" });
    }
    if (upload.maxFileSize !== undefined && payload.size > upload.maxFileSize) {
      throw s3Error("FILE_TOO_LARGE", {
        size: payload.size,
        maxFileSize: upload.maxFileSize,
      });
    }

    const key = demoKey(payload.route, payload.name);
    const ticket = `demo.${crypto.randomUUID()}`;
    tickets.set(ticket, {
      key,
      name: payload.name,
      size: payload.size,
      type: payload.type,
      metadata: payload.clientMetadata ?? {},
    });

    const headers: Record<string, string> = {};
    if (payload.type) headers["Content-Type"] = payload.type;
    return {
      key,
      bucket: BUCKET,
      url: "local://demo",
      expiresIn: 3600,
      ticket,
      method: "PUT",
      headers,
    };
  },

  async confirm(payload, options) {
    options?.signal?.throwIfAborted();
    const pending = tickets.get(payload.ticket);
    if (!pending) throw s3Error("UPLOAD_TICKET_INVALID");
    tickets.delete(payload.ticket);

    const { key, ...object } = pending;
    objects.set(key, object);
    return {
      key,
      bucket: BUCKET,
      ...object,
      eTag: '"demo"',
      lastModified: new Date().toISOString(),
    };
  },

  async download(payload, options) {
    options?.signal?.throwIfAborted();
    const { download } = routeEntry(payload.route);
    if (!download.enabled) {
      throw s3Error("FEATURE_DISABLED", { feature: "download" });
    }

    const { key } = payload;
    const object = objects.get(key);
    const stored = bytesKey(key);
    const localUrl = getDemoFileUrl(key);
    const sample = localUrl ? null : getDemoSampleFile(stored);
    const contentType =
      (localUrl ? getDemoFileByObjectUrl(localUrl)?.type : undefined) ||
      sample?.contentType ||
      object?.type;
    // Like the server: inline only for a type on the route's inlineTypes.
    const { disposition } = resolveInlineDisposition({
      contentType,
      fileName: payload.name ?? object?.name,
      allow: download.inlineTypes,
      requested: payload.disposition ?? download.disposition,
    });
    const expiresIn = Math.min(
      payload.expiresIn ?? download.maxExpiresIn,
      download.maxExpiresIn,
    );
    const response = {
      key,
      bucket: BUCKET,
      mode: "presign" as const,
      disposition,
      ...(contentType ? { contentType } : {}),
      expiresIn,
    };

    // A file uploaded on this page is served from its object URL.
    if (localUrl) return { ...response, url: localUrl };
    // A sample file is served from `public/demo/`. As on S3, the query asks
    // for an attachment: `next.config.ts` answers it with the header.
    if (sample) {
      const url = new URL(sample.url);
      if (disposition === "attachment") {
        url.searchParams.set("response-content-disposition", "attachment");
      }
      return { ...response, url: url.href };
    }

    // Anything else is made up in the browser: zero bytes of the stored (or
    // a default) size.
    const bytes = object?.size ?? SAMPLE_SIZES[stored] ?? MAX_FILE_SIZE;
    const url = fakeDownloadUrl(bytes, payload.name ?? object?.name);
    return { ...response, url };
  },

  async copy(payload, options) {
    options?.signal?.throwIfAborted();
    const route = payload.route ?? payload.source.route;
    if (!routeEntry(route).upload.enabled) {
      throw s3Error("FEATURE_DISABLED", { feature: "copy" });
    }
    if (!routeEntry(payload.source.route).download.enabled) {
      throw s3Error("FEATURE_DISABLED", { feature: "download" });
    }

    const from = payload.source.key;
    const source = objects.get(from);
    const localUrl = getDemoFileUrl(from);
    const file = localUrl ? getDemoFileByObjectUrl(localUrl) : null;
    const name =
      payload.name ?? source?.name ?? from.slice(from.lastIndexOf("/") + 1);
    const key = demoKey(route, name);
    // A file uploaded on this page gets its own copy of the bytes. A copy of
    // a sample file serves the sample.
    if (file) rememberDemoFile(key, file);
    else sampleCopies.set(key, bytesKey(from));
    const type =
      source?.type ??
      file?.type ??
      getDemoSampleFile(bytesKey(from))?.contentType;
    const object: DemoObject = {
      name,
      size: source?.size ?? file?.size ?? SAMPLE_SIZES[bytesKey(from)] ?? 0,
      ...(type ? { type } : {}),
      metadata: payload.clientMetadata ?? {},
    };
    objects.set(key, object);
    return {
      key,
      bucket: BUCKET,
      ...object,
      eTag: '"demo"',
      lastModified: new Date().toISOString(),
    };
  },

  async delete(payload, options) {
    routeEntry(payload.route);
    await removeDemoKey(payload.key, options);
    return { key: payload.key, bucket: BUCKET };
  },

  async deleteMany(payload, options) {
    routeEntry(payload.route);
    await Promise.all(payload.keys.map((key) => removeDemoKey(key, options)));
    return { deleted: [...payload.keys], failed: [] };
  },

  async catalog(options) {
    options?.signal?.throwIfAborted();
    return { routes };
  },

  // Demo routes set `multipart: false`, so the engine never calls these.
  multipart: {
    init: () => multipartDisabled(),
    signPart: () => multipartDisabled(),
    listParts: () => multipartDisabled(),
    complete: () => multipartDisabled(),
    abort: () => multipartDisabled(),
  },
};

async function multipartDisabled(): Promise<never> {
  throw s3Error("FEATURE_DISABLED", { feature: "multipart" });
}
