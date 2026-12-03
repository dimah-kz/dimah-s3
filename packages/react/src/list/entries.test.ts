import { describe, expect, it } from "vitest";
import { fileNameOf, objectKeyOf } from "./entries";

describe("objectKeyOf", () => {
  it("reads the object key, else the row id", () => {
    expect(objectKeyOf({ id: "a", file: { objectKey: "u/a.pdf" } })).toBe(
      "u/a.pdf",
    );
    expect(objectKeyOf({ id: "a", file: { objectKey: null } })).toBe("a");
    expect(objectKeyOf({ id: "a", file: { objectKey: "" } })).toBe("a");
  });
});

describe("fileNameOf", () => {
  it("reads the saved name apart from the shown one", () => {
    expect(
      fileNameOf({ file: { name: "Site plan", fileName: "site-plan.pdf" } }),
    ).toBe("site-plan.pdf");
  });

  it("falls back to the name", () => {
    expect(fileNameOf({ file: { name: "site-plan.pdf" } })).toBe(
      "site-plan.pdf",
    );
    expect(fileNameOf({ file: { name: "a.pdf", fileName: null } })).toBe(
      "a.pdf",
    );
    expect(fileNameOf({ file: { name: "a.pdf", fileName: "" } })).toBe("a.pdf");
  });
});
