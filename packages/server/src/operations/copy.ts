import {
  CompleteMultipartUploadCommand,
  CopyObjectCommand,
  CreateMultipartUploadCommand,
  UploadPartCopyCommand,
  type CompletedPart,
  type S3Client,
} from "@aws-sdk/client-s3";
import {
  fitFileName,
  isAPIError,
  S3_MAX_POST_OBJECT_BYTES,
  s3Error,
  type CopyResponse,
} from "@dimah-s3/core";
import type { copyBodySchema } from "@dimah-s3/core/schema";
import type * as z from "zod";
import { isAwsNotFound, isAwsPreconditionFailed } from "@/helpers/aws-errors";
import { abortMultipartBestEffort } from "@/helpers/best-effort";
import {
  finalizeConfirmed,
  verifiedObject,
} from "@/helpers/finalize-confirmed";
import { headObjectOrNotFound } from "@/helpers/head-object";
import { runGuards, runLifecycle } from "@/helpers/hooks";
import { readObjectMetadata } from "@/helpers/object-meta";
import { objectCommandExtras } from "@/helpers/object-s3";
import {
  assertFeature,
  getRoute,
  openObject,
  openRoute,
  prepareUploadTarget,
  type OpenedRouteContext,
  type OpenedUploadTarget,
} from "@/helpers/open-target";
import {
  partByteSize,
  partLayout,
  type PartLayout,
} from "@/helpers/part-layout";
import { runOperation } from "@/operations/run-operation";
import type { S3ServerCallOptions } from "@/types/config";
import type { CopySource } from "@/types/hook-contexts";
import type { ResolvedConfig } from "@/types/resolved";

/** Body of `POST /copy`, after validation. */
export type CopyBody = z.output<typeof copyBodySchema>;

const MIB = 1024 * 1024;
const GIB = 1024 * MIB;
const MINUTE_MS = 60 * 1000;

/**
 * How a copy is split. @internal Tests lower these to copy in parts
 * without gigabytes of data.
 */
export const copyLimits = {
  /** Largest copy in one CopyObject request. A larger one goes in parts. */
  singleMax: S3_MAX_POST_OBJECT_BYTES,
  /** Preferred part size of a copy in parts. The part layout may raise it. */
  partSize: 512 * MIB,
  /** Parts copied at once. */
  concurrency: 4,
};

/**
 * The confirm deadline of a copy: 15 minutes, as for `s3.put`, and one more
 * minute per whole GiB, so purge leaves a large copy alone while it runs.
 */
export function copyExpiresAt(size: number, now = Date.now()): Date {
  return new Date(now + 15 * MINUTE_MS + Math.floor(size / GIB) * MINUTE_MS);
}

/** The object a copy reads: its location, and the ETag HeadObject read. */
type CopyFrom = { bucket: string; key: string; eTag?: string };

/**
 * Copies a stored object into a route that takes copies (`POST /copy`,
 * `s3.api.copy`). The copy is an upload whose bytes come from the source:
 *
 * 1. Both routes exist, the destination has `upload.copy` and the source
 *    has `download` (`FEATURE_DISABLED`), and both use the same S3 client.
 * 2. The route guards run: the source route's, then the destination's
 *    when it is another route. The source key must be inside its route
 *    namespace (`KEY_INVALID`).
 * 3. The source route's `download.guard` runs with `operation: "copy"`,
 *    the read a download would need. Then HeadObject reads the source.
 * 4. The destination's upload policy runs as for `s3.put`: `fileTypes`
 *    and `maxFileSize` on the source's size and type and the copy's name,
 *    `upload.object()` (the server picks the key), and `upload.guard`, all
 *    with `kind: "copy"` and `source`. Over 5 GiB, the route must take
 *    multipart uploads (`FILE_TOO_LARGE` otherwise, and over 5 TiB).
 * 5. The copy is written with the destination's metadata, headers, tags,
 *    ACL and upload marker, only while the source keeps the ETag HeadObject
 *    read (`CONFLICT` otherwise). Up to 5 GiB, `upload.onStart` runs, then
 *    one CopyObject. Over it, CreateMultipartUpload opens an upload, then
 *    `upload.onStart` runs with its `uploadId`, UploadPartCopy copies the
 *    parts a few at a time, and CompleteMultipartUpload joins them. A
 *    failure or a disconnect aborts the upload. Either way S3 moves the
 *    bytes; none pass through the server.
 * 6. {@link finalizeConfirmed} checks the copy and runs
 *    `upload.onConfirmed`. `confirmGuard` does not run.
 */
export function copyObject(
  config: ResolvedConfig,
  body: CopyBody,
  options: S3ServerCallOptions = {},
): Promise<CopyResponse> {
  return runOperation(config, "copy", options, async (call) => {
    const destinationName = body.route ?? body.source.route;
    const destination = getRoute(config, destinationName);
    assertFeature(destination, "copy");
    const sourceRoute = getRoute(config, body.source.route);
    assertFeature(sourceRoute, "download");
    // CopyObject runs on one client, which must reach the source.
    if (sourceRoute.client !== destination.client) {
      throw s3Error("VALIDATION_ERROR", {
        issue: `[body.route] "${destination.name}" cannot copy from "${sourceRoute.name}": the routes use different S3 clients`,
      });
    }

    const source = await openObject(config, call, body.source, "download");
    const opened: OpenedRouteContext<"copy"> =
      destination.name === source.route.name
        ? // Its route guard already ran for the source.
          { route: destination, context: { ...call, route: destination.name } }
        : await openRoute(config, call, destination.name, "copy");

    const { download } = source.route;
    await runGuards(download.guard, {
      ...source.context,
      mode: download.mode,
      disposition: download.disposition,
    });
    const { signal } = call.request;
    const head = await headObjectOrNotFound(
      source.route.client,
      source.context.bucket,
      source.context.key,
      { abortSignal: signal },
    );
    const copied: CopySource = {
      route: source.route.name,
      bucket: source.context.bucket,
      key: source.context.key,
      object: verifiedObject(
        head,
        source.context.key,
        readObjectMetadata(head.Metadata).metadata,
      ),
    };
    const { object: sourceObject } = copied;

    // Over 5 TiB is `FILE_TOO_LARGE`, before any hook of the destination.
    const layout =
      opened.route.upload.multipart.enabled &&
      sourceObject.size > copyLimits.singleMax
        ? partLayout(sourceObject.size, copyLimits.partSize)
        : null;

    const target = await prepareUploadTarget(
      config,
      opened,
      {
        route: destination.name,
        file: {
          // A name another writer stored may break the upload name rule.
          name: body.name ?? fitFileName(sourceObject.name ?? ""),
          size: sourceObject.size,
          ...(sourceObject.type ? { type: sourceObject.type } : {}),
        },
        clientMetadata: body.clientMetadata,
        source: copied,
      },
      "copy",
    );
    const { route, context, object, uploadToken } = target;
    const from: CopyFrom = {
      bucket: copied.bucket,
      key: copied.key,
      ...(head.ETag ? { eTag: head.ETag } : {}),
    };
    const expiresAt = copyExpiresAt(sourceObject.size);

    let uploadId: string | undefined;
    if (layout) {
      uploadId = await createCopyUpload(route.client, target, signal);
      try {
        await runLifecycle(route.upload.onStart, {
          ...context,
          uploadToken,
          uploadId,
          expiresAt,
        });
        const upload = { bucket: object.bucket, key: object.key, uploadId };
        const parts = await copyParts(
          route.client,
          upload,
          from,
          layout,
          signal,
        );
        await route.client.send(
          new CompleteMultipartUploadCommand({
            Bucket: object.bucket,
            Key: object.key,
            UploadId: uploadId,
            MultipartUpload: { Parts: parts },
          }),
          { abortSignal: signal },
        );
      } catch (error) {
        await abortMultipartBestEffort(
          route.client,
          object.bucket,
          object.key,
          uploadId,
        );
        throw copyError(error);
      }
    } else {
      await runLifecycle(route.upload.onStart, {
        ...context,
        uploadToken,
        expiresAt,
      });
      const extras = objectCommandExtras(object);
      try {
        await route.client.send(
          new CopyObjectCommand({
            Bucket: object.bucket,
            Key: object.key,
            CopySource: copySourceHeader(from.bucket, from.key),
            ...(from.eTag ? { CopySourceIfMatch: from.eTag } : {}),
            // A copy gets the destination's metadata, headers and tags, not
            // the source's: it is a new upload.
            MetadataDirective: "REPLACE",
            // Only when a tag set must be replaced: providers without object
            // tags, such as Cloudflare R2, refuse the directive (501).
            ...(extras.Tagging || (head.TagCount ?? 0) > 0
              ? { TaggingDirective: "REPLACE" }
              : {}),
            ContentType: target.contentType,
            ContentDisposition: target.contentDisposition,
            ACL: object.acl,
            Metadata: target.s3Metadata,
            ...extras,
          }),
          { abortSignal: signal },
        );
      } catch (error) {
        throw copyError(error);
      }
    }

    const written = await headObjectOrNotFound(
      route.client,
      object.bucket,
      object.key,
    );
    return finalizeConfirmed({
      config,
      route,
      context,
      kind: "copy",
      uploadToken,
      ...(uploadId !== undefined ? { uploadId } : {}),
      file: context.file,
      acl: object.acl,
      head: written,
      source: copied,
    });
  });
}

/**
 * Opens the multipart upload of a copy in parts, with the destination's
 * type, disposition, ACL, metadata and upload marker, as multipart init
 * does. Returns its upload id.
 */
async function createCopyUpload(
  client: S3Client,
  target: OpenedUploadTarget<"copy">,
  signal: AbortSignal,
): Promise<string> {
  const { object } = target;
  const { UploadId: uploadId } = await client.send(
    new CreateMultipartUploadCommand({
      Bucket: object.bucket,
      Key: object.key,
      ContentType: target.contentType,
      ContentDisposition: target.contentDisposition,
      ACL: object.acl,
      Metadata: target.s3Metadata,
      ...objectCommandExtras(object),
    }),
    { abortSignal: signal },
  );
  if (!uploadId) {
    throw new Error(
      `CreateMultipartUpload returned no UploadId for "${object.key}".`,
    );
  }
  return uploadId;
}

/**
 * Copies the source into an open multipart upload with UploadPartCopy,
 * {@link copyLimits}`.concurrency` parts at a time. Each part reads its byte
 * range of the source, only while the source keeps the ETag HeadObject
 * read. The first failure, or a disconnect, stops the rest and is thrown.
 * Returns the parts in order, for CompleteMultipartUpload.
 */
async function copyParts(
  client: S3Client,
  upload: { bucket: string; key: string; uploadId: string },
  from: CopyFrom,
  layout: PartLayout,
  signal: AbortSignal,
): Promise<CompletedPart[]> {
  const stop = new AbortController();
  const onAbort = () => stop.abort(signal.reason);
  if (signal.aborted) onAbort();
  else signal.addEventListener("abort", onAbort, { once: true });

  const parts: CompletedPart[] = [];
  let next = 1;
  const copyNext = async () => {
    while (next <= layout.partCount && !stop.signal.aborted) {
      const partNumber = next++;
      const start = layout.partSize * (partNumber - 1);
      const end = start + partByteSize(layout, partNumber) - 1;
      try {
        const { CopyPartResult } = await client.send(
          new UploadPartCopyCommand({
            Bucket: upload.bucket,
            Key: upload.key,
            UploadId: upload.uploadId,
            PartNumber: partNumber,
            CopySource: copySourceHeader(from.bucket, from.key),
            CopySourceRange: `bytes=${start}-${end}`,
            ...(from.eTag ? { CopySourceIfMatch: from.eTag } : {}),
          }),
          { abortSignal: stop.signal },
        );
        if (!CopyPartResult?.ETag) {
          throw new Error(
            `UploadPartCopy returned no ETag for part ${partNumber} of "${upload.key}".`,
          );
        }
        parts.push({ PartNumber: partNumber, ETag: CopyPartResult.ETag });
      } catch (error) {
        // The first failure is the reason; the parts it stops add nothing.
        stop.abort(error);
        return;
      }
    }
  };

  try {
    // Every part request settles before the caller aborts the upload, so
    // no part lands after the abort.
    const workers = Math.min(copyLimits.concurrency, layout.partCount);
    await Promise.allSettled(Array.from({ length: workers }, copyNext));
  } finally {
    signal.removeEventListener("abort", onAbort);
  }
  // The first failed part, or a disconnect.
  stop.signal.throwIfAborted();
  return parts.sort((a, b) => (a.PartNumber ?? 0) - (b.PartNumber ?? 0));
}

/**
 * What a failed write of the copy returns: a source that changed, or an
 * upload aborted under the copy (by purge, after its deadline), is
 * `CONFLICT`, and a source that is gone is `OBJECT_NOT_FOUND`. Anything
 * else is thrown as it is.
 */
function copyError(error: unknown): unknown {
  if (isAPIError(error)) return error;
  if (isAwsPreconditionFailed(error) || isNoSuchUpload(error)) {
    return s3Error("CONFLICT", undefined, { cause: error });
  }
  if (isAwsNotFound(error)) {
    return s3Error("OBJECT_NOT_FOUND", undefined, { cause: error });
  }
  return error;
}

/** S3 no longer has the multipart upload: it was aborted or completed. */
function isNoSuchUpload(error: unknown): boolean {
  const { name, Code } = (error ?? {}) as { name?: unknown; Code?: unknown };
  return name === "NoSuchUpload" || Code === "NoSuchUpload";
}

/**
 * The `x-amz-copy-source` value: `bucket/key`, with each key segment
 * URL-encoded, as S3 requires.
 */
export function copySourceHeader(bucket: string, key: string): string {
  return `${bucket}/${key.split("/").map(encodeURIComponent).join("/")}`;
}
