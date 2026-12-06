import * as z from "zod";
import {
  clientMetadataSchema,
  objectKeySchema,
  optionalFileNameSchema,
  routeNameSchema,
} from "./shared";

/**
 * Body of `POST /copy`. The client names the object to copy and the route
 * the copy goes to; the server picks the copy's key, as for an upload.
 */
export const copyBodySchema = z.strictObject({
  /** The object to copy: a stored key inside its route's namespace. */
  source: z.strictObject({
    route: routeNameSchema,
    key: objectKeySchema,
  }),
  /** Route the copy is written to. Defaults to `source.route`. */
  route: routeNameSchema.optional(),
  /**
   * File name of the copy, under the rule of an upload name. A blank value
   * is omitted, and the copy keeps the source's stored name.
   */
  name: optionalFileNameSchema,
  /** Client extras for the hooks, as on an upload. Never written to S3. */
  clientMetadata: clientMetadataSchema.optional(),
});
