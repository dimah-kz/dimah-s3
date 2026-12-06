import { route, s3Error, type GuardContext } from "@dimah-s3/server";
import { createTestInstance } from "@dimah-s3/server/testing";
import { describe, expect, it, vi } from "vitest";
import { dbClient } from "@/client/db-client";
import { dbObjectSource } from "@/client/db-object-source";
import { DB_FOLDER_ID_KEY } from "@/constants";
import { memoryDbClient } from "@/test/fakes";
import type { DbPluginOptions } from "@/types/plugin";
import { db } from "./db";

type ChangeHooks = Pick<
  DbPluginOptions,
  "onObjectUpdated" | "onFolderCreated" | "onFolderUpdated" | "onFolderDeleted"
>;

/** `db()` and `dbClient()` on an in-memory bucket, through the HTTP handler. */
function setup(
  guard?: (context: GuardContext) => void,
  hooks: ChangeHooks = {},
) {
  return createTestInstance({
    ...(guard && { guard }),
    plugins: [
      db({
        client: memoryDbClient(),
        resolveScope: ({ request }) => {
          const user = request.headers.get("x-user");
          return user ? `user:${user}` : null;
        },
        ...hooks,
      }),
    ],
    clientPlugins: [dbClient()],
    routes: { uploads: route({ upload: true, delete: true }) },
  });
}

const asUser = (user: string) => ({ headers: { "x-user": user } });

describe("db() through the test kit", () => {
  it("tracks an upload and lists it through dbClient()", async () => {
    const { client, upload } = setup();

    const { key } = await upload(
      { route: "uploads", name: "a.txt", type: "text/plain", body: "hello" },
      asUser("1"),
    );
    const page = await client.db.listObjects({ folderId: "" }, asUser("1"));

    expect(page.objects).toEqual([
      expect.objectContaining({ key, name: "a.txt", size: 5 }),
    ]);
    await expect(
      client.db.listObjects({ folderId: "" }, asUser("2")),
    ).resolves.toMatchObject({ objects: [] });
  });

  it("names the db action in the guard context", async () => {
    const actions: (string | undefined)[] = [];
    const { client } = setup(({ plugin }) => {
      actions.push(plugin?.action);
    });

    await client.db.listObjects({ folderId: "" }, asUser("1"));
    await client.db.createFolder({ name: "docs" }, asUser("1"));

    expect(actions).toEqual(["listObjects", "createFolder"]);
  });

  it("lets a guard refuse one db action", async () => {
    const guard = vi.fn((context: GuardContext) => {
      if (
        context.plugin?.id === "db" &&
        context.plugin.action === "createFolder"
      ) {
        throw s3Error("FORBIDDEN");
      }
    });
    const { client } = setup(guard);

    await expect(
      client.db.createFolder({ name: "docs" }, asUser("1")),
    ).rejects.toMatchObject({ code: "FORBIDDEN", statusCode: 403 });
    await expect(
      client.db.listObjects({ folderId: "" }, asUser("1")),
    ).resolves.toMatchObject({ folders: [] });
  });

  it("runs the change hooks once each db write is saved", async () => {
    const onObjectUpdated = vi.fn();
    const onFolderCreated = vi.fn();
    const onFolderUpdated = vi.fn();
    const onFolderDeleted = vi.fn();
    const { client, upload } = setup(undefined, {
      onObjectUpdated,
      onFolderCreated,
      onFolderUpdated,
      onFolderDeleted,
    });

    const { folder: docs } = await client.db.createFolder(
      { name: "docs" },
      asUser("1"),
    );
    expect(onFolderCreated).toHaveBeenCalledWith(
      expect.objectContaining({
        scope: "user:1",
        operation: "folder.create",
        folder: expect.objectContaining({ id: docs.id, path: "docs" }),
      }),
    );

    const { folder: drawings } = await client.db.createFolder(
      { name: "drawings" },
      asUser("1"),
    );
    await client.db.updateFolder(
      { id: drawings.id, name: "plans", parentId: docs.id },
      asUser("1"),
    );
    expect(onFolderUpdated).toHaveBeenCalledWith(
      expect.objectContaining({
        operation: "folder.update",
        before: expect.objectContaining({ path: "drawings", parentId: null }),
        after: expect.objectContaining({
          path: "docs/plans",
          parentId: docs.id,
        }),
      }),
    );
    // The same name and parent change nothing, and run nothing.
    await client.db.updateFolder(
      { id: drawings.id, name: "plans", parentId: docs.id },
      asUser("1"),
    );
    expect(onFolderUpdated).toHaveBeenCalledTimes(1);

    const { key } = await upload(
      { route: "uploads", name: "a.txt", type: "text/plain", body: "hello" },
      asUser("1"),
    );
    await client.db.updateObject(
      { key, name: "b.txt", folderId: docs.id },
      asUser("1"),
    );
    expect(onObjectUpdated).toHaveBeenCalledWith(
      expect.objectContaining({
        scope: "user:1",
        operation: "update",
        before: expect.objectContaining({ name: "a.txt", folderId: null }),
        after: expect.objectContaining({ name: "b.txt", folderId: docs.id }),
        // Where it was and where it went, as `authorize` sees them.
        folder: null,
        destination: { folder: "docs", folderId: docs.id },
      }),
    );
    // A rename names no destination.
    await client.db.updateObject({ key, name: "c.txt" }, asUser("1"));
    expect(onObjectUpdated.mock.lastCall?.[0]).toMatchObject({
      folder: "docs",
    });
    expect(onObjectUpdated.mock.lastCall?.[0]).not.toHaveProperty(
      "destination",
    );
    await client.db.updateObject({ key, folderId: "" }, asUser("1"));
    expect(onObjectUpdated.mock.lastCall?.[0]).toMatchObject({
      folder: "docs",
      destination: { folder: null, folderId: null },
    });

    await client.db.deleteFolder({ id: drawings.id }, asUser("1"));
    expect(onFolderDeleted).toHaveBeenCalledWith(
      expect.objectContaining({
        operation: "folder.delete",
        folder: expect.objectContaining({ id: drawings.id }),
        recursive: false,
      }),
    );

    const { folder: archive } = await client.db.createFolder(
      { name: "archive" },
      asUser("1"),
    );
    await client.db.createFolder(
      { name: "2025", parentId: archive.id },
      asUser("1"),
    );
    await client.db.deleteFolder(
      { id: archive.id, recursive: true },
      asUser("1"),
    );
    expect(onFolderDeleted).toHaveBeenLastCalledWith(
      expect.objectContaining({
        folder: expect.objectContaining({ id: archive.id }),
        recursive: true,
      }),
    );

    // A missing folder, and a call refused before its write, run nothing.
    await client.db.deleteFolder({ id: drawings.id }, asUser("1"));
    await expect(
      client.db.updateObject({ key, name: "d.txt" }, asUser("2")),
    ).rejects.toMatchObject({ code: "OBJECT_NOT_FOUND" });
    expect(onFolderDeleted).toHaveBeenCalledTimes(2);
    expect(onObjectUpdated).toHaveBeenCalledTimes(3);
  });

  it("runs onFolderDeleted once for concurrent deletes of one folder", async () => {
    const onFolderDeleted = vi.fn();
    const { client } = setup(undefined, { onFolderDeleted });
    const { folder } = await client.db.createFolder(
      { name: "docs" },
      asUser("1"),
    );
    await Promise.all([
      client.db.deleteFolder({ id: folder.id }, asUser("1")),
      client.db.deleteFolder({ id: folder.id }, asUser("1")),
    ]);
    expect(onFolderDeleted).toHaveBeenCalledTimes(1);
  });

  it("fails the call when a change hook throws, and keeps the change", async () => {
    const { client } = setup(undefined, {
      onFolderCreated: () => {
        throw s3Error("CONFLICT");
      },
    });

    await expect(
      client.db.createFolder({ name: "docs" }, asUser("1")),
    ).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(
      client.db.listObjects({ folderId: "" }, asUser("1")),
    ).resolves.toMatchObject({
      folders: [expect.objectContaining({ name: "docs" })],
    });
  });
});

describe("copies through db()", () => {
  /** A route that takes copies, with an optional file cap per scope. */
  function copySetup(maxFiles?: number) {
    return createTestInstance({
      plugins: [
        db({
          client: memoryDbClient(),
          resolveScope: ({ request }) => {
            const user = request.headers.get("x-user");
            return user ? `user:${user}` : null;
          },
          ...(maxFiles !== undefined && { quota: { maxFiles } }),
        }),
      ],
      clientPlugins: [dbClient()],
      routes: {
        uploads: route({ upload: { copy: true }, download: true }),
      },
    });
  }

  it("records the copy as an active row in the folder it names", async () => {
    const { client, upload, storage } = copySetup();
    const { folder } = await client.db.createFolder(
      { name: "copies" },
      asUser("1"),
    );
    const { key } = await upload(
      { route: "uploads", name: "a.txt", type: "text/plain", body: "hello" },
      asUser("1"),
    );

    const copy = await client.copy(
      {
        source: { route: "uploads", key },
        name: "a (copy).txt",
        clientMetadata: { [DB_FOLDER_ID_KEY]: folder.id },
      },
      asUser("1"),
    );
    expect(copy.key).not.toBe(key);
    expect(storage.get(copy.key)?.body).toEqual(storage.get(key)?.body);

    const inFolder = await client.db.listObjects(
      { folderId: folder.id },
      asUser("1"),
    );
    expect(inFolder.objects).toEqual([
      expect.objectContaining({
        key: copy.key,
        name: "a (copy).txt",
        size: 5,
        contentType: "text/plain",
        folderId: folder.id,
        status: "active",
      }),
    ]);
    const atRoot = await client.db.listObjects({ folderId: "" }, asUser("1"));
    expect(atRoot.objects).toEqual([expect.objectContaining({ key })]);
  });

  it("hides another scope's object from a copy", async () => {
    const { client, upload, storage } = copySetup();
    const { key } = await upload(
      { route: "uploads", name: "a.txt", body: "hello" },
      asUser("1"),
    );
    await expect(
      client.copy({ source: { route: "uploads", key } }, asUser("2")),
    ).rejects.toMatchObject({ code: "OBJECT_NOT_FOUND" });
    expect(storage.objects.size).toBe(1);
  });

  it("counts a copy against the quota", async () => {
    const { client, upload, storage } = copySetup(1);
    const { key } = await upload(
      { route: "uploads", name: "a.txt", body: "hello" },
      asUser("1"),
    );
    await expect(
      client.copy({ source: { route: "uploads", key } }, asUser("1")),
    ).rejects.toMatchObject({
      code: "QUOTA_EXCEEDED",
      params: { limit: "files" },
    });
    expect(storage.objects.size).toBe(1);
  });

  it("copies through the list source's copyFile", async () => {
    const { client, upload } = copySetup();
    const { folder } = await client.db.createFolder(
      { name: "copies" },
      asUser("1"),
    );
    await upload(
      { route: "uploads", name: "a.txt", body: "hello" },
      asUser("1"),
    );
    const source = dbObjectSource(
      {
        listObjects: (input) => client.db.listObjects(input, asUser("1")),
      },
      { copy: (payload) => client.copy(payload, asUser("1")) },
    );
    const page = await source.query({
      parent: null,
      cursor: null,
      sort: null,
      search: "",
      signal: new AbortController().signal,
    });
    const [item] = page.items;
    if (!item || !source.copyFile) throw new Error("expected a copyable row");

    await source.copyFile({ item, parent: folder.id, name: "b.txt" });
    await expect(
      client.db.listObjects({ folderId: folder.id }, asUser("1")),
    ).resolves.toMatchObject({
      objects: [expect.objectContaining({ name: "b.txt", size: 5 })],
    });
  });
});
