import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CopyObjectCommand,
  CreateMultipartUploadCommand,
  HeadObjectCommand,
  S3ServiceException,
  UploadPartCopyCommand,
} from "@aws-sdk/client-s3";
import {
  buildContentDisposition,
  S3_MAX_POST_OBJECT_BYTES,
  S3_MIN_PART_SIZE,
  s3Error,
} from "@dimah-s3/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
import {
  copyExpiresAt,
  copyLimits,
  copyObject,
  copySourceHeader,
  type CopyBody,
} from "./copy";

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

/** Every command of one class that reached the memory S3, in order. */
function commandsOf<T>(
  s3: MemoryS3,
  type: abstract new (...args: never[]) => T,
) {
  return s3.send.mock.calls
    .map(([command]) => command)
    .filter((command): command is T => command instanceof type);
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

describe("copyObject tags", () => {
  /**
   * A provider without object tags, such as Cloudflare R2: CopyObject with
   * `x-amz-tagging-directive` answers 501 NotImplemented.
   */
  function refuseTaggingDirective(s3: MemoryS3) {
    const send = s3.send.getMockImplementation();
    s3.send.mockImplementation(async (command, options) => {
      if (
        command instanceof CopyObjectCommand &&
        command.input.TaggingDirective !== undefined
      ) {
        throw new S3ServiceException({
          name: "NotImplemented",
          $fault: "server",
          $metadata: { httpStatusCode: 501 },
          message: `Header 'x-amz-tagging-directive' with value '${command.input.TaggingDirective}' not implemented`,
        });
      }
      return send?.(command, options);
    });
  }

  it("copies on a provider without object tags", async () => {
    const { s3, config } = setup();
    refuseTaggingDirective(s3);
    const result = await copyObject(config, { source, route: "archive" });

    expect(text(s3.get(result.key)?.body)).toBe("hello");
    expect(copyCommand(s3)?.input).not.toHaveProperty("TaggingDirective");
    expect(copyCommand(s3)?.input).not.toHaveProperty("Tagging");
    expect(s3.get(result.key)?.tagging).toBeUndefined();
  });

  it("writes the destination's tags in place of the source's", async () => {
    const { s3, config } = setup({
      archive: {
        upload: { object: () => ({ tagging: { purpose: "archive" } }) },
      },
    });
    s3.seed(SOURCE_KEY, "hello", { tagging: "lifecycle=expire" });
    const result = await copyObject(config, { source, route: "archive" });

    expect(copyCommand(s3)?.input).toMatchObject({
      TaggingDirective: "REPLACE",
      Tagging: "purpose=archive",
    });
    expect(s3.get(result.key)?.tagging).toBe("purpose=archive");
  });

  it("drops the source's tags when the destination sets none", async () => {
    const { s3, config } = setup();
    s3.seed(SOURCE_KEY, "hello", { tagging: "lifecycle=expire" });
    const result = await copyObject(config, { source, route: "archive" });

    expect(copyCommand(s3)?.input).toMatchObject({
      TaggingDirective: "REPLACE",
    });
    expect(copyCommand(s3)?.input).not.toHaveProperty("Tagging");
    expect(s3.get(result.key)?.tagging).toBeUndefined();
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

  it("refuses a source over 5 GiB on a route without multipart uploads", async () => {
    const { s3, config } = setup({
      uploads: { upload: { multipart: { enabled: false } } },
    });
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

describe("copyObject in parts", () => {
  const MIB = 1024 * 1024;
  const SIZE = 2 * S3_MIN_PART_SIZE + 3;
  const BIG_KEY = "uploads/u1/video.mp4";
  const defaults = { ...copyLimits };

  beforeEach(() => {
    // A copy over 6 MiB goes in parts of 5 MiB, two at a time.
    Object.assign(copyLimits, {
      singleMax: 6 * MIB,
      partSize: S3_MIN_PART_SIZE,
      concurrency: 2,
    });
  });
  afterEach(() => {
    Object.assign(copyLimits, defaults);
  });

  /** {@link setup} with a source of three parts: 5 MiB, 5 MiB, 3 bytes. */
  function setupBig(routes: Parameters<typeof setup>[0] = {}) {
    const result = setup(routes);
    // A plain loop: a mapping callback per byte is slow on CI runners.
    const bytes = new Uint8Array(SIZE);
    for (let index = 0; index < SIZE; index++) bytes[index] = index % 251;
    result.s3.seed(BIG_KEY, bytes, { contentType: "video/mp4" });
    return { ...result, bytes };
  }
  const big = { source: { route: "uploads", key: BIG_KEY } };

  it("copies a source over the single limit in parts, in order", async () => {
    const { s3, config, bytes } = setupBig();
    const result = await copyObject(config, big);

    expect(result).toMatchObject({ size: SIZE, type: "video/mp4" });
    expect(result.eTag).toMatch(/-3$/);
    // `toEqual` walks 10 MiB element by element; compare the bytes at once.
    const copy = s3.get(result.key)?.body ?? new Uint8Array();
    expect(Buffer.compare(copy, bytes)).toBe(0);
    expect(copyCommand(s3)).toBeUndefined();

    const [created] = commandsOf(s3, CreateMultipartUploadCommand);
    expect(created?.input).toMatchObject({
      Key: result.key,
      ContentType: "video/mp4",
      ContentDisposition: buildContentDisposition("video.mp4"),
      ACL: "private",
      Metadata: { "dimah-upload": expect.any(String) },
    });
    const eTag = s3.get(BIG_KEY)?.eTag;
    expect(
      commandsOf(s3, UploadPartCopyCommand)
        .map(({ input }) => input)
        .toSorted((a, b) => (a.PartNumber ?? 0) - (b.PartNumber ?? 0)),
    ).toEqual([
      expect.objectContaining({
        PartNumber: 1,
        CopySourceRange: `bytes=0-${S3_MIN_PART_SIZE - 1}`,
        CopySource: copySourceHeader(TEST_BUCKET, BIG_KEY),
        CopySourceIfMatch: eTag,
      }),
      expect.objectContaining({
        PartNumber: 2,
        CopySourceRange: `bytes=${S3_MIN_PART_SIZE}-${2 * S3_MIN_PART_SIZE - 1}`,
      }),
      expect.objectContaining({
        PartNumber: 3,
        CopySourceRange: `bytes=${2 * S3_MIN_PART_SIZE}-${SIZE - 1}`,
      }),
    ]);
    const [completed] = commandsOf(s3, CompleteMultipartUploadCommand);
    expect(
      completed?.input.MultipartUpload?.Parts?.map((part) => part.PartNumber),
    ).toEqual([1, 2, 3]);
    expect(s3.uploads.size).toBe(0);
  });

  it("passes the upload id to onStart and onConfirmed", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    const onStart = vi.fn<(context: UploadOnStartContext) => void>();
    const onConfirmed = vi.fn<(context: UploadOnConfirmedContext) => void>();
    const { config } = setupBig({
      uploads: {
        upload: {
          onStart: [{ hook: onStart }],
          onConfirmed: [{ hook: onConfirmed }],
        },
      },
    });
    await copyObject(config, big);

    const started = onStart.mock.calls[0]?.[0];
    expect(started).toMatchObject({
      kind: "copy",
      uploadId: expect.any(String),
      expiresAt: copyExpiresAt(SIZE, NOW.getTime()),
    });
    expect(onConfirmed.mock.calls[0]?.[0].uploadId).toBe(started?.uploadId);
  });

  it("copies in one request on a route without multipart uploads", async () => {
    const { s3, config } = setupBig({
      uploads: { upload: { multipart: { enabled: false } } },
    });
    await copyObject(config, big);
    expect(copyCommand(s3)).toBeDefined();
    expect(commandsOf(s3, CreateMultipartUploadCommand)).toEqual([]);
  });

  it("returns CONFLICT and aborts the upload when the source changes", async () => {
    const { s3, config } = setupBig();
    const send = s3.send.getMockImplementation();
    s3.send.mockImplementation(async (command, options) => {
      if (command instanceof UploadPartCopyCommand) {
        s3.seed(BIG_KEY, "changed", { contentType: "video/mp4" });
      }
      return send?.(command, options);
    });
    await expect(copyObject(config, big)).rejects.toMatchObject({
      code: "CONFLICT",
    });
    expect(s3.uploads.size).toBe(0);
    expect([...s3.objects.keys()]).toEqual([
      `${TEST_BUCKET}/${SOURCE_KEY}`,
      `${TEST_BUCKET}/${BIG_KEY}`,
    ]);
  });

  it("aborts the upload when onStart refuses it", async () => {
    const { s3, config } = setupBig({
      uploads: {
        upload: {
          onStart: [
            {
              plugin: "db",
              hook: () => {
                throw s3Error("QUOTA_EXCEEDED", { limit: "bytes" });
              },
            },
          ],
        },
      },
    });
    await expect(copyObject(config, big)).rejects.toMatchObject({
      code: "QUOTA_EXCEEDED",
    });
    expect(commandsOf(s3, UploadPartCopyCommand)).toEqual([]);
    expect(s3.uploads.size).toBe(0);
  });

  it("stops copying and aborts the upload when the caller leaves", async () => {
    const { s3, config } = setupBig();
    const controller = new AbortController();
    const send = s3.send.getMockImplementation();
    s3.send.mockImplementation(async (command, options) => {
      if (command instanceof UploadPartCopyCommand) controller.abort();
      return send?.(command, options);
    });
    await expect(
      copyObject(config, big, { signal: controller.signal }),
    ).rejects.toBeDefined();
    expect(commandsOf(s3, CompleteMultipartUploadCommand)).toEqual([]);
    expect(s3.uploads.size).toBe(0);
  });

  it("refuses a source over 5 TiB before any upload hook", async () => {
    const guard = vi.fn();
    const object = vi.fn();
    const { s3, config } = setup({
      uploads: { upload: { object, guard: [{ hook: guard }] } },
    });
    const size = 5 * 1024 ** 4 + 1;
    s3.send.mockImplementationOnce(async () => ({
      ContentLength: size,
      ContentType: "video/mp4",
      ETag: '"e"',
    }));
    await expect(copyObject(config, { source })).rejects.toMatchObject({
      code: "FILE_TOO_LARGE",
      params: { size },
    });
    expect(commandsOf(s3, CreateMultipartUploadCommand)).toEqual([]);
    expect(object).not.toHaveBeenCalled();
    expect(guard).not.toHaveBeenCalled();
  });

  it("returns CONFLICT when the upload was aborted under the copy", async () => {
    const { s3, config } = setupBig();
    const send = s3.send.getMockImplementation();
    s3.send.mockImplementation(async (command, options) => {
      if (command instanceof CompleteMultipartUploadCommand) {
        throw new S3ServiceException({
          name: "NoSuchUpload",
          $fault: "client",
          $metadata: { httpStatusCode: 404 },
          message: "NoSuchUpload",
        });
      }
      return send?.(command, options);
    });
    await expect(copyObject(config, big)).rejects.toMatchObject({
      code: "CONFLICT",
    });
  });

  it("aborts the upload only after every part request settles", async () => {
    const { s3, config } = setupBig();
    const send = s3.send.getMockImplementation();
    const events: string[] = [];
    s3.send.mockImplementation(async (command, options) => {
      if (command instanceof UploadPartCopyCommand) {
        if (command.input.PartNumber === 1) {
          events.push("part 1 failed");
          throw new Error("part 1 failed");
        }
        // A slow part that S3 finishes even after its request was aborted.
        await new Promise((resolve) => setTimeout(resolve, 20));
        events.push(`part ${command.input.PartNumber} settled`);
        return send?.(command, options);
      }
      if (command instanceof AbortMultipartUploadCommand) events.push("abort");
      return send?.(command, options);
    });
    await expect(copyObject(config, big)).rejects.toBeDefined();
    expect(events).toEqual(["part 1 failed", "part 2 settled", "abort"]);
    expect(s3.uploads.size).toBe(0);
  });
});

describe("copyExpiresAt", () => {
  it("gives 15 minutes, and one more per whole GiB", () => {
    const GIB = 1024 ** 3;
    const minutes = (size: number) => copyExpiresAt(size, 0).getTime() / 60_000;
    expect(minutes(5)).toBe(15);
    expect(minutes(GIB - 1)).toBe(15);
    expect(minutes(5 * GIB + 1)).toBe(20);
  });
});
