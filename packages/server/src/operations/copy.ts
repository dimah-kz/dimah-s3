import { CopyObjectCommand } from "@aws-sdk/client-s3";
import { fitFileName, s3Error, type CopyResponse } from "@dimah-s3/core";
import type { copyBodySchema } from "@dimah-s3/core/schema";
import type * as z from "zod";
import { isAwsNotFound, isAwsPreconditionFailed } from "@/helpers/aws-errors";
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
} from "@/helpers/open-target";
import { runOperation } from "@/operations/run-operation";
import type { S3ServerCallOptions } from "@/types/config";
import type { CopySource } from "@/types/hook-contexts";
import type { ResolvedConfig } from "@/types/resolved";

/** Body of `POST /copy`, after validation. */
export type CopyBody = z.output<typeof copyBodySchema>;

/** How long a db row may stay pending for a copy, as for `s3.put`. */
const COPY_EXPIRES_IN_MS = 15 * 60 * 1000;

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
 * 4. The destination's upload policy runs as for `s3.put`: `fileTypes`,
 *    `maxFileSize` and the 5 GiB cap on the source's size and type and the
 *    copy's name, `upload.object()` (the server picks the key), and
 *    `upload.guard`, all with `kind: "copy"` and `source`.
 * 5. `upload.onStart` runs, then CopyObject writes the copy with the
 *    destination's metadata, headers, ACL and upload marker. It copies the
 *    source only while its ETag is the one HeadObject read; a change in
 *    between is `CONFLICT`.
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

    await runLifecycle(route.upload.onStart, {
      ...context,
      uploadToken,
      expiresAt: new Date(Date.now() + COPY_EXPIRES_IN_MS),
    });

    try {
      await route.client.send(
        new CopyObjectCommand({
          Bucket: object.bucket,
          Key: object.key,
          CopySource: copySourceHeader(copied.bucket, copied.key),
          ...(head.ETag ? { CopySourceIfMatch: head.ETag } : {}),
          // A copy gets the destination's metadata and headers, not the
          // source's: it is a new upload.
          MetadataDirective: "REPLACE",
          TaggingDirective: "REPLACE",
          ContentType: target.contentType,
          ContentDisposition: target.contentDisposition,
          ACL: object.acl,
          Metadata: target.s3Metadata,
          ...objectCommandExtras(object),
        }),
        { abortSignal: signal },
      );
    } catch (error) {
      if (isAwsPreconditionFailed(error)) {
        throw s3Error("CONFLICT", undefined, { cause: error });
      }
      if (isAwsNotFound(error)) {
        throw s3Error("OBJECT_NOT_FOUND", undefined, { cause: error });
      }
      throw error;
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
      file: context.file,
      acl: object.acl,
      head: written,
      source: copied,
    });
  });
}

/**
 * The `x-amz-copy-source` value: `bucket/key`, with each key segment
 * URL-encoded, as S3 requires.
 */
export function copySourceHeader(bucket: string, key: string): string {
  return `${bucket}/${key.split("/").map(encodeURIComponent).join("/")}`;
}
