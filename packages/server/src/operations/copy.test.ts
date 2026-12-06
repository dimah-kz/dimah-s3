import { CopyObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import {
  buildContentDisposition,
  S3_MAX_POST_OBJECT_BYTES,
  s3Error,
} from "@dimah-s3/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  memoryS3,
  mockS3,
  TEST_BUCKET,
  testConfig,
  testDownload,
  testRoute,
  testUpload,
  type MemoryS3,
} from "@/test/harness";
import type {
  CopySource,
  DownloadGuardContext,
  UploadGuardContext,
  UploadObjectContext,
  UploadOnConfirmedContext,
  UploadOnRejectedContext,
  UploadOnStartContext,
} from "@/types";
import type {
  ResolvedConfig,
  ResolvedDownload,
  ResolvedRoute,
  ResolvedUpload,
} from "@/types/resolved";
import { copyObject, copySourceHeader, type CopyBody } from "./copy";

const NOW = new Date("2026-01-01T00:00:00.000Z");
const SOURCE_KEY = "uploads/u1/report.txt";
const source = { route: "uploads", key: SOURCE_KEY };

type RouteOverrides = {
  upload?: Partial<ResolvedUpload>;
  download?: Partial<ResolvedDownload>;
  route?: Partial<ResolvedRoute>;
};

/**
 * Routes `uploads` and `archive` on one memory S3, both taking copies, and
 * a source object in `uploads`.
 */
function setup(
  routes: { uploads?: RouteOverrides; archive?: RouteOverrides } = {},
  config: Partial<ResolvedConfig> = {},
) {
  const s3 = memoryS3();
  const build = (name: string, overrides: RouteOverrides = {}) =>
    testRoute({
      name,
      client: s3.client,
      upload: testUpload({ copy: true, ...overrides.upload }),
      download: testDownload(overrides.download),
      ...overrides.route,
    });
  const resolved = testConfig({
    routes: {
      uploads: build("uploads", routes.uploads),
      archive: build("archive", routes.archive),
    },
    ...config,
  });
  s3.seed(SOURCE_KEY, "hello", {
    contentType: "text/plain",
    contentDisposition: buildContentDisposition("report.txt"),
    metadata: { owner: "u1" },
  });
  return { s3, config: resolved };
}

function copyCommand(s3: MemoryS3): CopyObjectCommand | undefined {
  return s3.send.mock.calls
    .map(([command]) => command)
    .find((command) => command instanceof CopyObjectCommand);
}

function text(bytes: Uint8Array | undefined): string {
  return new TextDecoder().decode(bytes);
}

afterEach(() => {
  vi.useRealTimers();
});

describe("copyObject", () => {
  it("writes a copy under a new key with the source's bytes and type", async () => {
    const { s3, config } = setup();
    const body: CopyBody = { source, name: "report (copy).txt" };
    const result = await copyObject(config, body);

    expect(result).toEqual({
      key: expect.stringMatching(
        /^uploads\/[\da-f-]{36}\/report \(copy\)\.txt$/,
      ),
      bucket: TEST_BUCKET,
      name: "report (copy).txt",
      size: 5,
      type: "text/plain",
      eTag: expect.any(String),
      lastModified: expect.any(String),
      metadata: {},
      acl: "private",
    });
    expect(text(s3.get(result.key)?.body)).toBe("hello");
    expect(text(s3.get(SOURCE_KEY)?.body)).toBe("hello");
    expect(copyCommand(s3)?.input).toMatchObject({
      Bucket: TEST_BUCKET,
      Key: result.key,
      CopySource: `${TEST_BUCKET}/${SOURCE_KEY}`,
      CopySourceIfMatch: s3.get(SOURCE_KEY)?.eTag,
      MetadataDirective: "REPLACE",
      TaggingDirective: "REPLACE",
      ContentType: "text/plain",
      ContentDisposition: buildContentDisposition("report (copy).txt"),
      ACL: "private",
      Metadata: { "dimah-upload": expect.any(String) },
    });
  });

  it("keeps the source's stored name when the body has none", async () => {
    const { config } = setup();
    const result = await copyObject(config, { source });
    expect(result.name).toBe("report.txt");
    expect(result.key).toMatch(/^uploads\/[\da-f-]{36}\/report\.txt$/);
  });

  it("names a copy from the key when the source has no stored name", async () => {
    const { s3, config } = setup();
    s3.seed("uploads/raw/data.bin", "abc");
    const result = await copyObject(config, {
      source: { route: "uploads", key: "uploads/raw/data.bin" },
    });
    expect(result).toMatchObject({ name: "data.bin", size: 3 });
  });

  it("copies into another route with that route's upload policy", async () => {
    const object = vi.fn<(context: UploadObjectContext) => object>(() => ({
      keyFolder: "copies",
      metadata: { copiedBy: "u2" },
      cacheControl: "max-age=60",
    }));
    const { s3, config } = setup({ archive: { upload: { object } } });
    const result = await copyObject(config, { source, route: "archive" });

    expect(result.key).toMatch(/^archive\/copies\/[\da-f-]{36}\/report\.txt$/);
    expect(result.metadata).toEqual({ copiedby: "u2" });
    expect(s3.get(result.key)).toMatchObject({
      cacheControl: "max-age=60",
      metadata: { copiedby: "u2", "dimah-upload": expect.any(String) },
    });
    expect(object).toHaveBeenCalledWith(
      expect.objectContaining({
        operation: "copy",
        route: "archive",
        file: { name: "report.txt", size: 5, type: "text/plain" },
        source: expect.objectContaining({
          route: "uploads",
          bucket: TEST_BUCKET,
          key: SOURCE_KEY,
          object: expect.objectContaining({
            name: "report.txt",
            size: 5,
            type: "text/plain",
            metadata: { owner: "u1" },
          }),
        }),
      }),
    );
  });

  it("URL-encodes each segment of the source key", async () => {
    const { s3, config } = setup();
    const key = "uploads/u1/sales report ۱۴۰۳+final.txt";
    s3.seed(key, "abc", { contentType: "text/plain" });
    const result = await copyObject(config, {
      source: { route: "uploads", key },
    });

    expect(copySourceHeader("b", "a b/c+d.txt")).toBe("b/a%20b/c%2Bd.txt");
    expect(copyCommand(s3)?.input.CopySource).toBe(
      copySourceHeader(TEST_BUCKET, key),
    );
    expect(text(s3.get(result.key)?.body)).toBe("abc");
  });

  it("passes clientMetadata to the hooks and never writes it", async () => {
    const guard = vi.fn<(context: UploadGuardContext) => void>();
    const { s3, config } = setup({
      uploads: { upload: { guard: [{ hook: guard }] } },
    });
    const result = await copyObject(config, {
      source,
      clientMetadata: { folder: "f1" },
    });

    expect(guard.mock.calls[0]?.[0].clientMetadata).toEqual({ folder: "f1" });
    expect(s3.get(result.key)?.metadata).not.toHaveProperty("folder");
  });
});

describe("copyObject checks", () => {
  it("needs upload.copy on the destination", async () => {
    const { s3, config } = setup({ archive: { upload: { copy: false } } });
    await expect(
      copyObject(config, { source, route: "archive" }),
    ).rejects.toMatchObject({
      code: "FEATURE_DISABLED",
      statusCode: 404,
      params: { feature: "copy" },
    });
    expect(s3.send).not.toHaveBeenCalled();
  });

  it("needs uploads on the destination", async () => {
    const { config } = setup({
      archive: {
        route: { upload: { enabled: false, multipart: { enabled: false } } },
      },
    });
    await expect(
      copyObject(config, { source, route: "archive" }),
    ).rejects.toMatchObject({
      code: "FEATURE_DISABLED",
      params: { feature: "copy" },
    });
  });

  it("needs downloads on the source route", async () => {
    const { s3, config } = setup({
      uploads: { route: { download: { enabled: false } } },
    });
    await expect(
      copyObject(config, { source, route: "archive" }),
    ).rejects.toMatchObject({
      code: "FEATURE_DISABLED",
      params: { feature: "download" },
    });
    expect(s3.send).not.toHaveBeenCalled();
  });

  it("rejects an unknown route", async () => {
    const { config } = setup();
    await expect(
      copyObject(config, { source, route: "nope" }),
    ).rejects.toMatchObject({ code: "ROUTE_NOT_FOUND" });
    await expect(
      copyObject(config, { source: { route: "nope", key: SOURCE_KEY } }),
    ).rejects.toMatchObject({ code: "ROUTE_NOT_FOUND" });
  });

  it("rejects routes on different S3 clients", async () => {
    const { s3, config } = setup({ archive: { route: { client: mockS3() } } });
    await expect(
      copyObject(config, { source, route: "archive" }),
    ).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      params: { issue: expect.stringContaining("different S3 clients") },
    });
    expect(s3.send).not.toHaveBeenCalled();
  });

  it("rejects a source key outside its route namespace", async () => {
    const { s3, config } = setup();
    s3.seed("archive/a.txt", "abc");
    await expect(
      copyObject(config, {
        source: { route: "uploads", key: "archive/a.txt" },
      }),
    ).rejects.toMatchObject({ code: "KEY_INVALID" });
    expect(s3.send).not.toHaveBeenCalled();
  });

  it("returns OBJECT_NOT_FOUND for a missing source", async () => {
    const { s3, config } = setup();
    await expect(
      copyObject(config, {
        source: { route: "uploads", key: "uploads/missing.txt" },
      }),
    ).rejects.toMatchObject({ code: "OBJECT_NOT_FOUND" });
    expect(copyCommand(s3)).toBeUndefined();
  });

  it("checks the destination's fileTypes and maxFileSize", async () => {
    const { s3, config } = setup({
      archive: { upload: { fileTypes: ["image/*"] } },
    });
    await expect(
      copyObject(config, { source, route: "archive" }),
    ).rejects.toMatchObject({ code: "FILE_TYPE_NOT_ALLOWED" });

    config.routes.archive.upload = testUpload({ copy: true, maxFileSize: 4 });
    await expect(
      copyObject(config, { source, route: "archive" }),
    ).rejects.toMatchObject({
      code: "FILE_TOO_LARGE",
      params: { size: 5, maxFileSize: 4 },
    });
    expect(copyCommand(s3)).toBeUndefined();
  });

  it("refuses a source over the 5 GiB CopyObject limit", async () => {
    const { s3, config } = setup();
    const size = S3_MAX_POST_OBJECT_BYTES + 1;
    s3.send.mockImplementationOnce(async (command) => {
      expect(command).toBeInstanceOf(HeadObjectCommand);
      return { ContentLength: size, ContentType: "text/plain", ETag: '"e"' };
    });
    await expect(copyObject(config, { source })).rejects.toMatchObject({
      code: "FILE_TOO_LARGE",
      params: { size, maxFileSize: S3_MAX_POST_OBJECT_BYTES },
    });
    expect(copyCommand(s3)).toBeUndefined();
  });

  it("returns CONFLICT when the source changes before the copy", async () => {
    const { s3, config } = setup();
    const send = s3.send.getMockImplementation();
    s3.send.mockImplementation(async (command, options) => {
      if (command instanceof CopyObjectCommand) {
        s3.seed(SOURCE_KEY, "changed", { contentType: "text/plain" });
      }
      return send?.(command, options);
    });
    await expect(copyObject(config, { source })).rejects.toMatchObject({
      code: "CONFLICT",
      statusCode: 409,
    });
    expect(s3.objects.size).toBe(1);
  });
});

describe("copyObject hooks", () => {
  it("runs the guards and hooks in order, each with operation copy", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    const calls: string[] = [];
    const record =
      (name: string) =>
      ({ operation }: { operation: string }) => {
        calls.push(`${name}:${operation}`);
      };
    const downloadGuard = vi.fn<(context: DownloadGuardContext) => void>();
    const uploadGuard = vi.fn<(context: UploadGuardContext) => void>();
    const onStart = vi.fn<(context: UploadOnStartContext) => void>();
    const onConfirmed = vi.fn<(context: UploadOnConfirmedContext) => void>();
    const confirmGuard = vi.fn();
    const { s3, config } = setup(
      {
        uploads: {
          route: { guard: [{ hook: record("source route") }] },
          download: {
            mode: "proxy",
            guard: [
              { hook: record("download.guard") },
              { hook: downloadGuard },
            ],
          },
        },
        archive: {
          route: { guard: [{ hook: record("destination route") }] },
          upload: {
            guard: [{ hook: record("upload.guard") }, { hook: uploadGuard }],
            onStart: [{ hook: record("onStart") }, { hook: onStart }],
            confirmGuard: [{ hook: confirmGuard }],
            onConfirmed: [
              { hook: record("onConfirmed") },
              { hook: onConfirmed },
            ],
          },
        },
      },
      { guard: [{ hook: record("instance") }] },
    );
    const result = await copyObject(config, { source, route: "archive" });

    expect(calls).toEqual([
      "instance:copy",
      "source route:copy",
      "destination route:copy",
      "download.guard:copy",
      "upload.guard:copy",
      "onStart:copy",
      "onConfirmed:copy",
    ]);
    expect(confirmGuard).not.toHaveBeenCalled();

    const read = downloadGuard.mock.calls[0]?.[0];
    expect(read).toMatchObject({
      route: "uploads",
      key: SOURCE_KEY,
      bucket: TEST_BUCKET,
      mode: "proxy",
      disposition: "attachment",
    });
    expect(read?.name).toBeUndefined();
    expect(read?.expiresIn).toBeUndefined();

    const copied: CopySource = {
      route: "uploads",
      bucket: TEST_BUCKET,
      key: SOURCE_KEY,
      object: expect.objectContaining({ size: 5, type: "text/plain" }),
    };
    const uploadToken = copyCommand(s3)?.input.Metadata?.["dimah-upload"];
    expect(uploadGuard.mock.calls[0]?.[0]).toMatchObject({
      route: "archive",
      key: result.key,
      kind: "copy",
      file: { name: "report.txt", size: 5, type: "text/plain" },
      source: copied,
    });
    expect(onStart.mock.calls[0]?.[0]).toMatchObject({
      kind: "copy",
      uploadToken,
      source: copied,
      expiresAt: new Date(NOW.getTime() + 15 * 60 * 1000),
    });
    expect(onConfirmed.mock.calls[0]?.[0]).toMatchObject({
      kind: "copy",
      key: result.key,
      uploadToken,
      source: copied,
      object: expect.objectContaining({ name: "report.txt", size: 5 }),
    });
  });

  it("runs the route guard once for a copy within one route", async () => {
    const guard = vi.fn();
    const { config } = setup({
      uploads: { route: { guard: [{ hook: guard }] } },
    });
    await copyObject(config, { source });
    expect(guard).toHaveBeenCalledTimes(1);
  });

  it("copies nothing when download.guard refuses the read", async () => {
    const { s3, config } = setup({
      uploads: {
        download: {
          guard: [
            {
              hook: () => {
                throw s3Error("FORBIDDEN");
              },
            },
          ],
        },
      },
    });
    await expect(
      copyObject(config, { source, route: "archive" }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(s3.send).not.toHaveBeenCalled();
  });

  it("skips CopyObject when upload.guard or onStart refuses", async () => {
    const refuse = () => {
      throw s3Error("QUOTA_EXCEEDED", { limit: "bytes" });
    };
    const { s3, config } = setup({
      uploads: { upload: { guard: [{ plugin: "db", hook: refuse }] } },
    });
    await expect(copyObject(config, { source })).rejects.toMatchObject({
      code: "QUOTA_EXCEEDED",
    });
    config.routes.uploads.upload = testUpload({
      copy: true,
      onStart: [{ plugin: "db", hook: refuse }],
    });
    await expect(copyObject(config, { source })).rejects.toMatchObject({
      code: "QUOTA_EXCEEDED",
    });
    expect(copyCommand(s3)).toBeUndefined();
  });

  it("deletes the copy and runs onRejected when a plugin onConfirmed refuses it", async () => {
    const onRejected = vi.fn<(context: UploadOnRejectedContext) => void>();
    const { s3, config } = setup({
      uploads: {
        upload: {
          onConfirmed: [
            {
              plugin: "db",
              hook: () => {
                throw s3Error("QUOTA_EXCEEDED", { limit: "files" });
              },
            },
          ],
          onRejected: [{ hook: onRejected }],
        },
      },
    });
    await expect(copyObject(config, { source })).rejects.toMatchObject({
      code: "QUOTA_EXCEEDED",
    });
    expect([...s3.objects.keys()]).toEqual([`${TEST_BUCKET}/${SOURCE_KEY}`]);
    expect(onRejected).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: "copy",
        error: expect.objectContaining({ code: "QUOTA_EXCEEDED" }),
        source: expect.objectContaining({ key: SOURCE_KEY }),
      }),
    );
  });

  it("checks the copy's content with verifyContent", async () => {
    const { s3, config } = setup({
      archive: { upload: { verifyContent: true, checksum: true } },
    });
    s3.seed("uploads/u1/fake.png", "not a png", { contentType: "image/png" });
    await expect(
      copyObject(config, {
        source: { route: "uploads", key: "uploads/u1/fake.png" },
        route: "archive",
      }),
    ).rejects.toMatchObject({ code: "FILE_CONTENT_MISMATCH" });
    expect(s3.objects.size).toBe(2);
  });
});
