import { pluginPath, type PluginPath } from "@dimah-s3/core";
import { createS3Endpoint, type S3Endpoint } from "@dimah-s3/server/plugins";
import type { ShareOwnerOperations } from "./owner";
import {
  createLinkBodySchema,
  downloadBodySchema,
  fileQuerySchema,
  linkIdQuerySchema,
  listLinksQuerySchema,
  listSharedQuerySchema,
  openLinkQuerySchema,
  unlockLinkBodySchema,
  updateLinkBodySchema,
} from "./schemas";
import type { ShareVisitorOperations } from "./visitor";

type OwnerResult<K extends keyof ShareOwnerOperations> = Awaited<
  ReturnType<ShareOwnerOperations[K]>
>;
type VisitorResult<K extends keyof ShareVisitorOperations> = Awaited<
  ReturnType<ShareVisitorOperations[K]>
>;

/** The endpoints `share()` mounts, keyed by their `shareClient()` action names. */
export type ShareEndpoints = {
  createLink: S3Endpoint<
    PluginPath<"share", "link">,
    { method: "POST"; body: typeof createLinkBodySchema },
    OwnerResult<"createLink">
  >;
  listLinks: S3Endpoint<
    PluginPath<"share", "links">,
    { method: "GET"; query: typeof listLinksQuerySchema },
    OwnerResult<"listLinks">
  >;
  getLink: S3Endpoint<
    PluginPath<"share", "link">,
    { method: "GET"; query: typeof linkIdQuerySchema },
    OwnerResult<"getLink">
  >;
  updateLink: S3Endpoint<
    PluginPath<"share", "link">,
    { method: "PATCH"; body: typeof updateLinkBodySchema },
    OwnerResult<"updateLink">
  >;
  revokeLink: S3Endpoint<
    PluginPath<"share", "link">,
    { method: "DELETE"; query: typeof linkIdQuerySchema },
    OwnerResult<"revokeLink">
  >;
  openLink: S3Endpoint<
    PluginPath<"share", "open">,
    { method: "GET"; query: typeof openLinkQuerySchema },
    VisitorResult<"openLink">
  >;
  unlockLink: S3Endpoint<
    PluginPath<"share", "unlock">,
    { method: "POST"; body: typeof unlockLinkBodySchema },
    VisitorResult<"unlockLink">
  >;
  listShared: S3Endpoint<
    PluginPath<"share", "items">,
    { method: "GET"; query: typeof listSharedQuerySchema },
    VisitorResult<"listShared">
  >;
  downloadShared: S3Endpoint<
    PluginPath<"share", "download">,
    { method: "POST"; body: typeof downloadBodySchema },
    VisitorResult<"downloadShared">
  >;
  sharedFile: S3Endpoint<
    PluginPath<"share", "file">,
    { method: "GET"; query: typeof fileQuerySchema },
    VisitorResult<"sharedFile">
  >;
};

/**
 * The share plugin's HTTP endpoints. Guards see each one as
 * `operation: "plugin"` with `plugin: { id: "share", action }`, where
 * `action` is its key:
 *
 * - Owner, with a session: `POST /share/link` (`createLink`),
 *   `GET /share/links` (`listLinks`), `GET /share/link` (`getLink`),
 *   `PATCH /share/link` (`updateLink`), `DELETE /share/link` (`revokeLink`).
 * - Visitor, with a token: `GET /share/open` (`openLink`), `POST /share/unlock`
 *   (`unlockLink`), `GET /share/items` (`listShared`), `POST /share/download`
 *   (`downloadShared`), and `GET /share/file` (`sharedFile`), which streams a
 *   file in proxy mode.
 */
export function createShareEndpoints(
  owner: ShareOwnerOperations,
  visitor: ShareVisitorOperations,
): ShareEndpoints {
  return {
    createLink: createS3Endpoint(
      pluginPath("share", "link"),
      { method: "POST", body: createLinkBodySchema },
      (ctx) => owner.createLink(ctx.context, ctx.body),
    ),
    listLinks: createS3Endpoint(
      pluginPath("share", "links"),
      { method: "GET", query: listLinksQuerySchema },
      (ctx) => owner.listLinks(ctx.context, ctx.query),
    ),
    getLink: createS3Endpoint(
      pluginPath("share", "link"),
      { method: "GET", query: linkIdQuerySchema },
      (ctx) => owner.getLink(ctx.context, ctx.query),
    ),
    updateLink: createS3Endpoint(
      pluginPath("share", "link"),
      { method: "PATCH", body: updateLinkBodySchema },
      (ctx) => owner.updateLink(ctx.context, ctx.body),
    ),
    revokeLink: createS3Endpoint(
      pluginPath("share", "link"),
      { method: "DELETE", query: linkIdQuerySchema },
      (ctx) => owner.revokeLink(ctx.context, ctx.query),
    ),
    openLink: createS3Endpoint(
      pluginPath("share", "open"),
      { method: "GET", query: openLinkQuerySchema },
      (ctx) => visitor.openLink(ctx.context, ctx.query),
    ),
    unlockLink: createS3Endpoint(
      pluginPath("share", "unlock"),
      { method: "POST", body: unlockLinkBodySchema },
      (ctx) => visitor.unlockLink(ctx.context, ctx.body),
    ),
    listShared: createS3Endpoint(
      pluginPath("share", "items"),
      { method: "GET", query: listSharedQuerySchema },
      (ctx) => visitor.listShared(ctx.context, ctx.query),
    ),
    downloadShared: createS3Endpoint(
      pluginPath("share", "download"),
      { method: "POST", body: downloadBodySchema },
      (ctx) => visitor.downloadShared(ctx.context, ctx.body),
    ),
    sharedFile: createS3Endpoint(
      pluginPath("share", "file"),
      { method: "GET", query: fileQuerySchema },
      (ctx) => visitor.sharedFile(ctx.context, ctx.query),
    ),
  };
}
