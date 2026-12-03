import { afterEach, describe, expect, it, vi } from "vitest";
import {
  insertObject,
  testDatabases,
  setupTestDatabase,
} from "@/test/databases";
import { createDbStore } from "./create-db-store";
import {
  PURGE_CLAIM_MS,
  uploadTokenOf,
  type UpsertPendingInput,
} from "./object-store";

const MINUTE = 60_000;
const inAMinute = () => new Date(Date.now() + MINUTE);
const aMinuteAgo = () => new Date(Date.now() - MINUTE);

function pending(
  overrides: Partial<UpsertPendingInput> = {},
): UpsertPendingInput {
  return {
    bucket: "b",
    key: "k",
    scope: "user:1",
    route: "uploads",
    folderId: null,
    name: "a.txt",
    contentType: "text/plain",
    declaredSize: 100,
    uploadToken: "t1",
    expiresAt: inAMinute(),
    ...overrides,
  };
}

describe.each(testDatabases)("object store ($name)", (factory) => {
  const client = setupTestDatabase(factory);
  const store = () => createDbStore<{ starred: boolean }>(client()).objects;

  describe("upsertPending", () => {
    it("gives a re-upload over a deleted row a fresh row", async () => {
      const deleted = await insertObject(client(), {
        key: "k",
        status: "deleted",
        deletedAt: new Date(),
      });

      const written = await store().upsertPending(pending());
      expect(written.status).toBe("pending");
      expect(written.id).not.toBe(deleted.id);
    });

    it("updates only the row it was pinned to", async () => {
      const row = await insertObject(client(), { key: "k", folderId: null });

      await expect(
        store().update(
          { bucket: "b", key: "k", scope: "user:2" },
          { name: "x.txt" },
        ),
      ).resolves.toBeNull();
      await expect(
        store().update(
          { bucket: "b", key: "k", id: row.id, scope: "user:1" },
          { name: "x.txt" },
        ),
      ).resolves.toMatchObject({ name: "x.txt" });
    });

    it("writes a pending row with the ticket's token and deadline", async () => {
      const expiresAt = inAMinute();
      const written = await store().upsertPending(
        pending({ folderId: "docs/q4", uploadId: "up-1", expiresAt }),
      );

      expect(written).toMatchObject({
        status: "pending",
        folderId: "docs/q4",
        name: "a.txt",
        declaredSize: 100,
        size: null,
        uploadId: "up-1",
        uploadToken: "t1",
        expiresAt,
      });
      await expect(store().find({ bucket: "b", key: "k" })).resolves.toEqual(
        written,
      );
    });

    it("resets the row for a new upload at the same key", async () => {
      await insertObject(client(), {
        key: "k",
        status: "pending",
        uploadToken: "old",
        attributes: { starred: true },
      });

      const written = await store().upsertPending(
        pending({ uploadToken: "t2" }),
      );
      expect(written).toMatchObject({
        status: "pending",
        uploadToken: "t2",
        attributes: null,
      });
      await expect(
        store().count("user:1", { status: "pending" }),
      ).resolves.toBe(1);
    });

    it("refuses to replace an active object unless overwrite is set", async () => {
      await insertObject(client(), { key: "k", uploadToken: "old", size: 5 });

      await expect(store().upsertPending(pending())).rejects.toMatchObject({
        code: "OBJECT_EXISTS",
        statusCode: 409,
      });
      await expect(
        store().find({ bucket: "b", key: "k" }),
      ).resolves.toMatchObject({ status: "active", uploadToken: "old" });
    });

    it("keeps an overwritten object active until the overwrite is confirmed", async () => {
      const createdAt = new Date("2024-01-01T00:00:00.000Z");
      await insertObject(client(), {
        key: "k",
        folderId: "avatars",
        name: "me.png",
        size: 5,
        eTag: '"e0"',
        uploadToken: "old",
        attributes: { starred: true },
        createdAt,
      });
      const expiresAt = inAMinute();

      const written = await store().upsertPending(
        pending({
          overwrite: true,
          folderId: null,
          uploadId: "up-1",
          expiresAt,
        }),
      );
      expect(written).toMatchObject({
        status: "active",
        folderId: "avatars",
        name: "me.png",
        size: 5,
        eTag: '"e0"',
        attributes: { starred: true },
        createdAt,
        uploadId: "up-1",
        uploadToken: "t1",
        declaredSize: 100,
        expiresAt,
      });
      await expect(store().count("user:1")).resolves.toBe(1);
      // The overwrite reserves its declared bytes until it lands or expires.
      await expect(store().usage("user:1")).resolves.toEqual({
        totalBytes: 100,
        objectCount: 1,
      });
    });

    it("refuses to take over a row that purge has claimed", async () => {
      await insertObject(client(), {
        key: "k",
        status: "purging",
        uploadToken: "old",
        expiresAt: inAMinute(),
      });

      for (const overwrite of [false, true]) {
        await expect(
          store().upsertPending(pending({ overwrite })),
        ).rejects.toMatchObject({ code: "CONFLICT" });
      }
      await expect(
        store().find({ bucket: "b", key: "k" }),
      ).resolves.toMatchObject({ status: "purging", uploadToken: "old" });
    });

    it("lets one of two concurrent first uploads at a key win", async () => {
      const results = await Promise.allSettled([
        store().upsertPending(pending({ uploadToken: "t1" })),
        store().upsertPending(pending({ uploadToken: "t2" })),
      ]);

      const won = results.flatMap((result) =>
        result.status === "fulfilled" ? [result.value] : [],
      );
      const lost = results.flatMap((result) =>
        result.status === "rejected" ? [result.reason] : [],
      );
      expect(won).toHaveLength(1);
      expect(lost).toEqual([expect.objectContaining({ code: "CONFLICT" })]);
      await expect(
        store().find({ bucket: "b", key: "k" }),
      ).resolves.toMatchObject({ uploadToken: won[0]?.uploadToken });
    });

    it("reuses a deleted row", async () => {
      await insertObject(client(), { key: "k", status: "deleted" });
      await expect(store().upsertPending(pending())).resolves.toMatchObject({
        status: "pending",
        deletedAt: null,
      });
    });
  });

  describe("markActive", () => {
    const confirm = {
      bucket: "b",
      key: "k",
      uploadToken: "t1",
      size: 120,
      eTag: '"etag"',
      s3Metadata: { label: "x" },
    };

    it("promotes the pending row of the same upload", async () => {
      await store().upsertPending(pending({ uploadId: "up-1" }));

      const active = await store().markActive(confirm);
      expect(active).toMatchObject({
        status: "active",
        size: 120,
        declaredSize: null,
        eTag: '"etag"',
        s3Metadata: { label: "x" },
        uploadId: null,
        uploadToken: "t1",
        expiresAt: null,
      });
      expect(active.confirmedAt).toBeInstanceOf(Date);
    });

    it("returns the stored row on a replay", async () => {
      await store().upsertPending(pending());
      const first = await store().markActive(confirm);

      const replay = await store().markActive({ ...confirm, size: 999 });
      expect(replay).toEqual(first);
    });

    it("confirms an overwrite in place, and detects its replay", async () => {
      await insertObject(client(), {
        key: "k",
        folderId: "avatars",
        size: 5,
        uploadToken: "old",
      });
      await store().upsertPending(pending({ overwrite: true }));

      const active = await store().markActive(confirm);
      expect(active).toMatchObject({
        status: "active",
        folderId: "avatars",
        size: 120,
        declaredSize: null,
        eTag: '"etag"',
        uploadToken: "t1",
        expiresAt: null,
      });
      await expect(
        store().markActive({ ...confirm, size: 999 }),
      ).resolves.toEqual(active);
      await expect(
        store().markActive({ ...confirm, uploadToken: "old" }),
      ).rejects.toMatchObject({ code: "OBJECT_NOT_FOUND" });
    });

    it("rejects a token that does not match the pending row", async () => {
      await store().upsertPending(pending({ uploadToken: "newer" }));

      await expect(store().markActive(confirm)).rejects.toMatchObject({
        code: "OBJECT_NOT_FOUND",
      });
      await expect(store().find(confirm)).resolves.toMatchObject({
        status: "pending",
        uploadToken: "newer",
      });
    });

    it.each(["purging", "deleted"] as const)(
      "rejects a %s row",
      async (status) => {
        await insertObject(client(), { key: "k", status, uploadToken: "t1" });
        await expect(store().markActive(confirm)).rejects.toMatchObject({
          code: "OBJECT_NOT_FOUND",
        });
        await expect(store().find(confirm)).resolves.toMatchObject({
          status,
        });
      },
    );

    it("rejects a missing row", async () => {
      await expect(store().markActive(confirm)).rejects.toMatchObject({
        code: "OBJECT_NOT_FOUND",
      });
    });
  });

  describe("update", () => {
    it("changes the given fields of an active row", async () => {
      await insertObject(client(), { key: "k", name: "a.txt", size: 5 });

      const updated = await store().update(
        { bucket: "b", key: "k" },
        { folderId: "docs", attributes: { starred: true } },
      );
      expect(updated).toMatchObject({
        name: "a.txt",
        folderId: "docs",
        attributes: { starred: true },
      });

      const moved = await store().update(
        { bucket: "b", key: "k" },
        { name: "b.txt", folderId: null },
      );
      expect(moved).toMatchObject({
        name: "b.txt",
        folderId: null,
        attributes: { starred: true },
      });
    });

    it("returns null when no active row is there", async () => {
      await insertObject(client(), { key: "p", status: "pending" });
      const ref = (key: string) => ({ bucket: "b", key });

      await expect(store().update(ref("p"), { name: "x" })).resolves.toBeNull();
      await expect(
        store().update(ref("none"), { name: "x" }),
      ).resolves.toBeNull();
      await expect(store().find(ref("p"))).resolves.toMatchObject({
        name: "p",
      });
    });
  });

  describe("delete", () => {
    it("soft-deletes and keeps the row, which then cannot be confirmed", async () => {
      await store().upsertPending(pending());
      await store().softDelete({ bucket: "b", key: "k" });

      const row = await store().find({ bucket: "b", key: "k" });
      expect(row).toMatchObject({ status: "deleted" });
      expect(row?.deletedAt).toBeInstanceOf(Date);
      await expect(
        store().markActive({
          bucket: "b",
          key: "k",
          uploadToken: "t1",
          size: 1,
        }),
      ).rejects.toMatchObject({ code: "OBJECT_NOT_FOUND" });
    });

    it("hard-deletes the row", async () => {
      await insertObject(client(), { key: "k" });
      await store().hardDelete({ bucket: "b", key: "k" });
      await expect(store().find({ bucket: "b", key: "k" })).resolves.toBeNull();
    });

    it("cancels a pending upload by removing its row", async () => {
      await store().upsertPending(pending());
      const ref = { bucket: "b", key: "k" };

      await store().cancelUpload({ ...ref, uploadToken: "other" });
      await expect(store().find(ref)).resolves.not.toBeNull();

      await store().cancelUpload({ ...ref, uploadToken: "t1" });
      await expect(store().find(ref)).resolves.toBeNull();
    });

    it("cancels an overwrite and keeps the previous object", async () => {
      await insertObject(client(), { key: "k", size: 5, uploadToken: "old" });
      await store().upsertPending(
        pending({ overwrite: true, uploadId: "up-1" }),
      );
      const ref = { bucket: "b", key: "k" };

      await store().cancelUpload({ ...ref, uploadToken: "t1" });
      await expect(store().find(ref)).resolves.toMatchObject({
        status: "active",
        size: 5,
        uploadId: null,
        uploadToken: null,
        declaredSize: null,
        expiresAt: null,
      });
      // A confirm of the cancelled upload is no replay.
      await expect(
        store().markActive({ ...ref, uploadToken: "t1", size: 1 }),
      ).rejects.toMatchObject({ code: "OBJECT_NOT_FOUND" });
    });

    it("leaves a confirmed row alone on cancelUpload and discardUpload", async () => {
      await insertObject(client(), { key: "k", uploadToken: "t1" });
      const upload = { bucket: "b", key: "k", uploadToken: "t1" };

      await store().cancelUpload(upload);
      await store().discardUpload(upload);
      await expect(
        store().find({ bucket: "b", key: "k" }),
      ).resolves.toMatchObject({ status: "active", uploadToken: "t1" });
    });

    it("discards the row of an upload in flight, overwrite or not", async () => {
      await store().upsertPending(pending({ key: "new" }));
      await insertObject(client(), { key: "old", uploadToken: "t0" });
      await store().upsertPending(pending({ key: "old", overwrite: true }));

      for (const key of ["new", "old"]) {
        const ref = { bucket: "b", key };
        await store().discardUpload({ ...ref, uploadToken: "other" });
        await expect(store().find(ref)).resolves.not.toBeNull();
        await store().discardUpload({ ...ref, uploadToken: "t1" });
        await expect(store().find(ref)).resolves.toBeNull();
      }
    });
  });

  describe("count and usage", () => {
    async function seed() {
      await insertObject(client(), { key: "a1", size: 100, folderId: "docs" });
      await insertObject(client(), { key: "a2", size: 50, route: "avatars" });
      await insertObject(client(), {
        key: "live",
        status: "pending",
        declaredSize: 30,
        expiresAt: inAMinute(),
      });
      await insertObject(client(), {
        key: "expired",
        status: "pending",
        declaredSize: 1000,
        expiresAt: aMinuteAgo(),
      });
      await insertObject(client(), {
        key: "purging",
        status: "purging",
        declaredSize: 1000,
        expiresAt: aMinuteAgo(),
      });
      await insertObject(client(), {
        key: "gone",
        status: "deleted",
        size: 1000,
      });
      await insertObject(client(), {
        key: "other",
        scope: "user:2",
        size: 1000,
      });
    }

    it("counts active rows by default, and only live pending rows", async () => {
      await seed();
      const count = store().count;

      await expect(count("user:1")).resolves.toBe(2);
      await expect(count("user:1", { status: "pending" })).resolves.toBe(1);
      await expect(count("user:1", { status: "deleted" })).resolves.toBe(1);
      await expect(count("user:1", { folderId: "docs" })).resolves.toBe(1);
      await expect(count("user:1", { folderId: null })).resolves.toBe(1);
      await expect(count("user:1", { route: "avatars" })).resolves.toBe(1);
    });

    it("sums active sizes and live pending declared sizes", async () => {
      await seed();
      await expect(store().usage("user:1")).resolves.toEqual({
        totalBytes: 180,
        objectCount: 3,
      });
      await expect(store().usage("user:3")).resolves.toEqual({
        totalBytes: 0,
        objectCount: 0,
      });
    });

    it("sums one folder, including the folders below it when asked", async () => {
      await seed();
      await expect(
        store().usage("user:1", { folderId: "docs" }),
      ).resolves.toEqual({ totalBytes: 100, objectCount: 1 });
      await expect(
        store().usage("user:1", { folderId: null }),
      ).resolves.toEqual({ totalBytes: 80, objectCount: 2 });
      await expect(
        store().usage("user:1", { folderId: "docs", recursive: true }),
      ).resolves.toEqual({ totalBytes: 100, objectCount: 1 });
    });

    it("leaves the excluded row out", async () => {
      await seed();
      await expect(
        store().usage("user:1", { excluding: { bucket: "b", key: "live" } }),
      ).resolves.toEqual({ totalBytes: 150, objectCount: 2 });
    });

    it("keeps the larger size of an overwrite in flight, and the stored size once it lapsed", async () => {
      await insertObject(client(), {
        key: "growing",
        size: 10,
        declaredSize: 400,
        uploadToken: "t1",
        expiresAt: inAMinute(),
      });
      await insertObject(client(), {
        key: "shrinking",
        size: 300,
        declaredSize: 20,
        uploadToken: "t2",
        expiresAt: inAMinute(),
      });
      await insertObject(client(), {
        key: "lapsed",
        size: 40,
        declaredSize: 500,
        uploadToken: "t3",
        expiresAt: aMinuteAgo(),
      });
      await expect(store().usage("user:1")).resolves.toEqual({
        totalBytes: 740,
        objectCount: 3,
      });
    });

    it("sums each folder on its own", async () => {
      await seed();
      await insertObject(client(), { key: "d2", size: 7, folderId: "docs" });
      await insertObject(client(), {
        key: "p1",
        status: "pending",
        declaredSize: 5,
        expiresAt: inAMinute(),
        folderId: "photos",
      });
      await insertObject(client(), {
        key: "p2",
        size: 2,
        declaredSize: 60,
        uploadToken: "t1",
        expiresAt: inAMinute(),
        folderId: "photos",
      });
      const usage = await store().usageByFolder("user:1", [
        "docs",
        "photos",
        "empty",
        "docs",
      ]);
      expect(Object.fromEntries(usage)).toEqual({
        docs: { totalBytes: 107, objectCount: 2 },
        photos: { totalBytes: 65, objectCount: 2 },
      });
    });

    it("counts the live rows like usage does, without reading them", async () => {
      await seed();
      const usage = await store().usage("user:1");

      await expect(store().liveCount("user:1")).resolves.toBe(
        usage.objectCount,
      );
      await expect(
        store().liveCount("user:1", {
          excluding: { bucket: "b", key: "live" },
        }),
      ).resolves.toBe(usage.objectCount - 1);
      // Another bucket's key with the same name is not the excluded row.
      await expect(
        store().liveCount("user:1", {
          excluding: { bucket: "other", key: "live" },
        }),
      ).resolves.toBe(usage.objectCount);
      await expect(store().liveCount("user:3")).resolves.toBe(0);
    });
  });

  describe("purge", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    async function seed() {
      await insertObject(client(), {
        key: "old",
        status: "pending",
        uploadToken: "t-old",
        expiresAt: new Date(Date.now() - 3 * MINUTE),
      });
      await insertObject(client(), {
        key: "overwrite",
        uploadToken: "t-over",
        size: 5,
        expiresAt: new Date(Date.now() - 2 * MINUTE),
      });
      await insertObject(client(), {
        key: "stuck",
        status: "purging",
        expiresAt: aMinuteAgo(),
      });
      await insertObject(client(), {
        key: "live",
        status: "pending",
        expiresAt: inAMinute(),
      });
      await insertObject(client(), { key: "active" });
      await insertObject(client(), {
        key: "overwriting",
        uploadToken: "t-live",
        // After `live`, so the two never tie and fall back to random ids.
        expiresAt: new Date(Date.now() + 2 * MINUTE),
      });
    }

    const keys = async () =>
      (await store().findStale()).map((object) => object.key);

    it("finds stale pending rows, expired overwrites, and lapsed claims, oldest first", async () => {
      await seed();
      await expect(keys()).resolves.toEqual(["old", "overwrite", "stuck"]);
      await expect(store().findStale({ limit: 1 })).resolves.toHaveLength(1);
    });

    it("claims a stale row once and deletes it while purging", async () => {
      await seed();
      const [old] = await store().findStale({ limit: 1 });
      if (!old) throw new Error("expected a stale row");

      await expect(store().claimStale(old.id)).resolves.toMatchObject({
        key: "old",
        status: "purging",
        uploadToken: "t-old",
      });
      await expect(store().claimStale(old.id)).resolves.toBeNull();
      await expect(
        store().markActive({
          bucket: "b",
          key: "old",
          uploadToken: "t-old",
          size: 1,
        }),
      ).rejects.toMatchObject({ code: "OBJECT_NOT_FOUND" });

      await store().deletePurged(old.id);
      await expect(
        store().find({ bucket: "b", key: "old" }),
      ).resolves.toBeNull();
    });

    it("gives concurrent claims of a row to one caller", async () => {
      await seed();
      const old = await store().find({ bucket: "b", key: "old" });
      if (!old) throw new Error("expected the stale row");

      const claims = await Promise.all([
        store().claimStale(old.id),
        store().claimStale(old.id),
      ]);
      expect(claims.filter((claim) => claim !== null)).toHaveLength(1);
    });

    it("claims an expired overwrite and keeps the object listed", async () => {
      await seed();
      const overwrite = await store().find({ bucket: "b", key: "overwrite" });
      if (!overwrite) throw new Error("expected the overwrite");

      const claimed = await store().claimStale(overwrite.id);
      expect(claimed).toMatchObject({
        status: "active",
        uploadToken: "purge:t-over",
        updatedAt: overwrite.updatedAt,
      });
      expect(claimed && uploadTokenOf(claimed)).toBe("t-over");
      await expect(store().claimStale(overwrite.id)).resolves.toBeNull();
      await expect(store().count("user:1")).resolves.toBe(3);
    });

    it("blocks the confirm of an overwrite once it is claimed", async () => {
      await seed();
      const ref = { bucket: "b", key: "overwrite" };
      const overwrite = await store().find(ref);
      if (!overwrite) throw new Error("expected the overwrite");
      const claimed = await store().claimStale(overwrite.id);
      if (!claimed?.uploadToken) throw new Error("expected the claim");

      await expect(
        store().markActive({ ...ref, uploadToken: "t-over", size: 9 }),
      ).rejects.toMatchObject({ code: "OBJECT_NOT_FOUND" });
      await expect(store().find(ref)).resolves.toMatchObject({
        size: 5,
        expiresAt: claimed.expiresAt,
      });
      // Purge ends the claimed upload by the token it moved aside.
      await store().discardUpload({ ...ref, uploadToken: claimed.uploadToken });
      await expect(store().find(ref)).resolves.toBeNull();
    });

    it("claims a lapsed overwrite claim again, keeping the upload's token", async () => {
      await seed();
      const overwrite = await store().find({ bucket: "b", key: "overwrite" });
      if (!overwrite) throw new Error("expected the overwrite");
      const claimed = await store().claimStale(overwrite.id);

      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime((claimed?.expiresAt?.getTime() ?? 0) + MINUTE);
      const again = await store().claimStale(overwrite.id);
      expect(again?.uploadToken).toBe("purge:t-over");
      expect(again && uploadTokenOf(again)).toBe("t-over");
    });

    it("makes a claimed row stale again once the claim lapses", async () => {
      await seed();
      const old = await store().find({ bucket: "b", key: "old" });
      if (!old) throw new Error("expected the stale row");
      const claimedAt = Date.now();
      const claimed = await store().claimStale(old.id);
      const deadline = claimed?.expiresAt?.getTime() ?? 0;
      expect(deadline).toBeGreaterThanOrEqual(claimedAt + PURGE_CLAIM_MS);

      await expect(keys()).resolves.toEqual(["overwrite", "stuck"]);
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(deadline + MINUTE);
      // It queues behind every row that expired before the claim.
      await expect(keys()).resolves.toEqual([
        "overwrite",
        "stuck",
        "live",
        "overwriting",
        "old",
      ]);
      await expect(store().claimStale(old.id)).resolves.toMatchObject({
        status: "purging",
      });
    });

    it("does not claim a live or confirmed row", async () => {
      await seed();
      for (const key of ["live", "active", "overwriting"]) {
        const row = await store().find({ bucket: "b", key });
        await expect(store().claimStale(row?.id ?? "")).resolves.toBeNull();
      }
      await expect(store().claimStale("missing")).resolves.toBeNull();
    });

    it("keeps a new upload off the key until the claimed row is gone", async () => {
      await seed();
      const old = await store().find({ bucket: "b", key: "old" });
      if (!old) throw new Error("expected the stale row");
      await store().claimStale(old.id);
      const upload = pending({ key: "old", uploadToken: "t-new" });

      await expect(store().upsertPending(upload)).rejects.toMatchObject({
        code: "CONFLICT",
      });
      await store().deletePurged(old.id);
      await expect(store().upsertPending(upload)).resolves.toMatchObject({
        status: "pending",
        uploadToken: "t-new",
      });
    });

    it("prunes deleted rows older than the cutoff", async () => {
      const day = 24 * 60 * MINUTE;
      await insertObject(client(), {
        key: "older",
        status: "deleted",
        deletedAt: new Date(Date.now() - 10 * day),
      });
      await insertObject(client(), {
        key: "recent",
        status: "deleted",
        deletedAt: new Date(),
      });
      await insertObject(client(), { key: "kept" });

      const cutoff = new Date(Date.now() - day);
      await expect(store().pruneDeleted(cutoff)).resolves.toBe(1);
      await expect(store().pruneDeleted(cutoff)).resolves.toBe(0);
      await expect(
        store().count("user:1", { status: "deleted" }),
      ).resolves.toBe(1);
      await expect(store().count("user:1")).resolves.toBe(1);
    });
  });
});
