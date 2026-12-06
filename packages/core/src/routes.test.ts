import { describe, expect, it } from "vitest";
import {
  S3_API_BASE_PATH,
  S3_API_ROUTES,
  normalizeS3ApiBasePath,
} from "./routes";

describe("normalizeS3ApiBasePath", () => {
  it.each([
    ["/api/s3/", "/api/s3"],
    ["/api/s3", "/api/s3"],
    ["/s3/", "/s3"],
    ["/api/s3///", "/api/s3"],
    ["///api/s3///", "/api/s3"],
    ["api/s3", "/api/s3"],
    [" /api/s3 ", "/api/s3"],
    ["/", ""],
    ["", ""],
  ])(
    "normalizes %s to one leading slash and none trailing",
    (input, expected) => {
      expect(normalizeS3ApiBasePath(input)).toBe(expected);
    },
  );

  it("strips a long trailing slash run", () => {
    expect(normalizeS3ApiBasePath(`/api/s3${"/".repeat(100_000)}`)).toBe(
      "/api/s3",
    );
  });
});

describe("S3_API_ROUTES", () => {
  it("freezes the default mount and relative paths (protocol SSOT)", () => {
    expect(S3_API_BASE_PATH).toBe("/api/s3");
    expect(S3_API_ROUTES).toEqual({
      upload: "/presign/upload",
      confirm: "/presign/upload/confirm",
      download: "/presign/download",
      file: "/file",
      catalog: "/routes",
      delete: "/delete",
      deleteMany: "/delete/batch",
      copy: "/copy",
      multipartInit: "/presign/multipart/init",
      multipartSignPart: "/presign/multipart/part",
      multipartListParts: "/presign/multipart/parts",
      multipartComplete: "/presign/multipart/complete",
      multipartAbort: "/presign/multipart/abort",
    });
  });

  it("keeps every path unique", () => {
    const paths = Object.values(S3_API_ROUTES);
    expect(new Set(paths).size).toBe(paths.length);
  });
});
