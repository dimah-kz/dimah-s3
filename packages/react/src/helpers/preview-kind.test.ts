import { describe, expect, it } from "vitest";
import { resolvePreviewKind } from "./preview-kind";

describe("resolvePreviewKind", () => {
  it.each([
    ["image/png", "image"],
    ["image/svg+xml", "image"],
    ["video/mp4", "video"],
    ["audio/mpeg", "audio"],
    ["application/pdf", "pdf"],
    ["text/plain", "text"],
    ["text/csv", "text"],
    ["application/json", "text"],
    ["application/ld+json", "text"],
    ["application/zip", null],
    [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      null,
    ],
  ] as const)("previews %s as %s", (contentType, kind) => {
    expect(resolvePreviewKind({ contentType })).toBe(kind);
  });

  it("ignores parameters and case", () => {
    expect(
      resolvePreviewKind({ contentType: "Text/Plain; charset=utf-8" }),
    ).toBe("text");
  });

  it("types an untyped object from its file name", () => {
    expect(
      resolvePreviewKind({
        contentType: "application/octet-stream",
        fileName: "Clip.MP4",
      }),
    ).toBe("video");
    expect(resolvePreviewKind({ fileName: "plan.pdf" })).toBe("pdf");
  });

  it("keeps a real type over the file name", () => {
    expect(
      resolvePreviewKind({ contentType: "application/zip", fileName: "a.png" }),
    ).toBeNull();
  });

  it("returns null when nothing gives a type", () => {
    expect(resolvePreviewKind({})).toBeNull();
    expect(resolvePreviewKind({ fileName: "README" })).toBeNull();
    expect(
      resolvePreviewKind({ contentType: null, fileName: null }),
    ).toBeNull();
  });
});
