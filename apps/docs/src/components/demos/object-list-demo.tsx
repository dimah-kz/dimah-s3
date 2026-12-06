"use client";

import { useCallback, useState } from "react";
import { s3Error, type S3Api } from "@dimah-s3/core";
import {
  useDelete,
  useFetchDownload,
  useObjectList,
  useObjectListSelection,
  useS3Api,
  useUpload,
  type ObjectListEntry,
  type ObjectListFolder,
  type ObjectListSource,
} from "@dimah-s3/react";
import { memoryObjectSource } from "@dimah-s3/react/engine";
import { useShareLinks } from "@dimah-s3/share/react";
import {
  ObjectList,
  ObjectListContent,
  ObjectListEntryMenu,
  ObjectListHeader,
  ObjectListSearch,
  ObjectListSortMenu,
  ObjectListUploadStatus,
  ObjectListUsage,
  ObjectListViewToggle,
  UploadTrigger,
} from "@dimah-s3/ui";
import { ShareLinkDialog, shareTargetOf } from "@dimah-s3/ui/share";
import { Share2Icon } from "lucide-react";
import { rememberDemoFile } from "@/lib/demo/client-object-store";
import { createDemoShareLinks } from "@/lib/demo/share-links";

type LibraryFile = {
  id: string;
  name: string;
  /** `/`-separated folder path, or `null` for the root. */
  folder: string | null;
  size: number;
  type: string;
  updatedAt: string;
  key?: string;
};

const FILES: LibraryFile[] = [
  {
    id: "brand",
    name: "Brand-guidelines-final-approved-for-print-and-web-Q4-2026-do-not-rename.pdf",
    folder: null,
    size: 4_192,
    type: "application/pdf",
    updatedAt: "2026-06-08",
  },
  {
    id: "cover",
    name: "Cover.jpg",
    folder: null,
    size: 93_967,
    type: "image/jpeg",
    updatedAt: "2026-02-15",
  },
  {
    id: "notes",
    name: "Launch notes.md",
    folder: null,
    size: 1_235,
    type: "text/markdown",
    updatedAt: "2026-07-22",
  },
  {
    id: "roadmap",
    name: "Roadmap.pdf",
    folder: null,
    size: 1_651,
    type: "application/pdf",
    updatedAt: "2026-03-01",
  },
  {
    id: "pricing",
    name: "Pricing.xlsx",
    folder: null,
    size: 2_349,
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    updatedAt: "2026-08-08",
  },
  {
    id: "jingle",
    name: "Jingle.wav",
    folder: null,
    size: 176_444,
    type: "audio/wav",
    updatedAt: "2026-04-15",
  },
  {
    id: "contract",
    name: "Contract.docx",
    folder: null,
    size: 1_509,
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    updatedAt: "2026-09-22",
  },
  {
    id: "spec",
    name: "Product spec.md",
    folder: null,
    size: 1_453,
    type: "text/markdown",
    updatedAt: "2026-05-01",
  },
  {
    id: "budget",
    name: "Q4 budget.xlsx",
    folder: null,
    size: 2_459,
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    updatedAt: "2026-01-08",
  },
  {
    id: "mountains",
    name: "Mountains.jpg",
    folder: null,
    size: 90_736,
    type: "image/jpeg",
    updatedAt: "2026-06-15",
  },
  {
    id: "release",
    name: "Release notes.txt",
    folder: null,
    size: 870,
    type: "text/plain",
    updatedAt: "2026-02-22",
  },
  {
    id: "proposal",
    name: "Proposal.pdf",
    folder: null,
    size: 2_569,
    type: "application/pdf",
    updatedAt: "2026-07-01",
  },
  {
    id: "a11y",
    name: "Accessibility.md",
    folder: null,
    size: 1_160,
    type: "text/markdown",
    updatedAt: "2026-08-15",
  },
  {
    id: "q1",
    name: "Q1.pdf",
    folder: "Invoices",
    size: 1_691,
    type: "application/pdf",
    updatedAt: "2026-04-22",
  },
  {
    id: "q2",
    name: "Q2.pdf",
    folder: "Invoices",
    size: 1_693,
    type: "application/pdf",
    updatedAt: "2026-09-01",
  },
  {
    id: "q3",
    name: "Q3.pdf",
    folder: "Invoices",
    size: 1_656,
    type: "application/pdf",
    updatedAt: "2026-05-08",
  },
  {
    id: "q4",
    name: "Q4.pdf",
    folder: "Invoices",
    size: 1_694,
    type: "application/pdf",
    updatedAt: "2026-01-15",
  },
  {
    id: "receipt",
    name: "Receipt.png",
    folder: "Invoices/2026",
    size: 20_889,
    type: "image/png",
    updatedAt: "2026-06-22",
  },
  {
    id: "january",
    name: "January.pdf",
    folder: "Invoices/2026/January",
    size: 1_654,
    type: "application/pdf",
    updatedAt: "2026-02-01",
  },
  {
    id: "hero",
    name: "Hero.jpg",
    folder: "Images",
    size: 105_728,
    type: "image/jpeg",
    updatedAt: "2026-07-08",
  },
  {
    id: "logo",
    name: "Logo.svg",
    folder: "Images",
    size: 502,
    type: "image/svg+xml",
    updatedAt: "2026-03-15",
  },
  {
    id: "icon",
    name: "Icon.png",
    folder: "Images",
    size: 26_875,
    type: "image/png",
    updatedAt: "2026-08-22",
  },
  {
    id: "social",
    name: "Social.png",
    folder: "Images",
    size: 24_547,
    type: "image/png",
    updatedAt: "2026-04-01",
  },
  {
    id: "texture",
    name: "Texture.jpg",
    folder: "Images",
    size: 74_934,
    type: "image/jpeg",
    updatedAt: "2026-09-08",
  },
  {
    id: "wordmark",
    name: "Wordmark.svg",
    folder: "Images",
    size: 772,
    type: "image/svg+xml",
    updatedAt: "2026-05-15",
  },
  {
    id: "aurora",
    name: "Aurora.jpg",
    folder: "Images",
    size: 122_362,
    type: "image/jpeg",
    updatedAt: "2026-01-22",
  },
  {
    id: "pattern",
    name: "Pattern.png",
    folder: "Images",
    size: 32_976,
    type: "image/png",
    updatedAt: "2026-06-01",
  },
];

const PAGE_SIZE = 6;
const PAGE_DELAY_MS = 400;
const LIMITS = {
  maxBytes: 32 * 1024 * 1024,
  maxFiles: 40,
};

function fileObjectKey(file: LibraryFile) {
  return file.key ?? `uploads/${file.id}/${file.name}`;
}

function isInFolder(path: string | null, folder: string) {
  return path === folder || (path?.startsWith(`${folder}/`) ?? false);
}

/** Folder ids are paths. A rename rewrites that path and everything inside it. */
function rewriteFolderPath(path: string, from: string, to: string) {
  if (path === from) return to;
  const prefix = `${from}/`;
  if (!path.startsWith(prefix)) return path;
  return to + path.slice(from.length);
}

/** A folder name as the demo takes it, else `FOLDER_INVALID`. */
function folderName(input: string) {
  const name = input.trim();
  if (!name || name === "." || name === ".." || name.includes("/")) {
    throw s3Error("FOLDER_INVALID");
  }
  return name;
}

/** The demo's records. Uploads, deletes, renames, moves, and New folder edit them. */
function createCatalog() {
  let files = FILES;
  /** Folders made with New folder. They stay listed while empty. */
  let folders = new Set<string>();
  return {
    files: () => files,
    add(file: LibraryFile) {
      files = [...files, file];
    },
    remove(objectKey: string) {
      files = files.filter((file) => fileObjectKey(file) !== objectKey);
    },
    /** Created folders that sit directly in `parent`. */
    emptyFolders(parent: string | null): ObjectListFolder[] {
      const prefix = parent ? `${parent}/` : "";
      return [...folders]
        .filter((id) => id.startsWith(prefix))
        .map((id) => ({ id, name: id.slice(prefix.length) }))
        .filter((folder) => !folder.name.includes("/"));
    },
    renameFile(id: string, name: string): LibraryFile {
      const current = files.find((file) => file.id === id);
      if (!current) throw s3Error("OBJECT_NOT_FOUND");
      // Pin the key before the name changes, so download still finds the blob.
      const next: LibraryFile = {
        ...current,
        name,
        key: current.key ?? fileObjectKey(current),
      };
      files = files.map((file) => (file.id === id ? next : file));
      return next;
    },
    renameFolder(id: string, input: string): ObjectListFolder {
      const name = folderName(input);
      const parent = id.includes("/") ? id.slice(0, id.lastIndexOf("/")) : null;
      return placeFolder(id, parent, name);
    },
    moveFolder(id: string, parent: string | null) {
      if (parent === id || (parent?.startsWith(`${id}/`) ?? false)) {
        throw s3Error("FOLDER_INVALID");
      }
      placeFolder(id, parent, id.slice(id.lastIndexOf("/") + 1));
    },
    moveFile(id: string, parent: string | null) {
      files = files.map((file) =>
        file.id === id ? { ...file, folder: parent } : file,
      );
    },
    createFolder(parent: string | null, input: string): ObjectListFolder {
      const name = folderName(input);
      const id = parent ? `${parent}/${name}` : name;
      if (exists(id)) throw s3Error("FOLDER_EXISTS");
      folders = new Set(folders).add(id);
      return { id, name };
    },
    /** Drops a folder and the empty ones below it once their files are gone. */
    deleteFolder(id: string) {
      if (files.some((file) => isInFolder(file.folder, id))) {
        throw s3Error("FOLDER_NOT_EMPTY");
      }
      folders = new Set([...folders].filter((path) => !isInFolder(path, id)));
    },
  };

  function exists(id: string) {
    return folders.has(id) || files.some((file) => isInFolder(file.folder, id));
  }

  /** Renames or moves folder `id` to `name` inside `parent`, with what it holds. */
  function placeFolder(
    id: string,
    parent: string | null,
    name: string,
  ): ObjectListFolder {
    const nextId = parent ? `${parent}/${name}` : name;
    if (nextId === id) return { id, name };
    if (!exists(id)) throw s3Error("FOLDER_NOT_FOUND");
    if (exists(nextId)) throw s3Error("FOLDER_EXISTS");
    files = files.map((file) =>
      file.folder == null
        ? file
        : { ...file, folder: rewriteFolderPath(file.folder, id, nextId) },
    );
    folders = new Set(
      [...folders].map((folderId) => rewriteFolderPath(folderId, id, nextId)),
    );
    return { id: nextId, name };
  }
}

type Catalog = ReturnType<typeof createCatalog>;

/**
 * The list source. `memoryObjectSource` reads folders from the records, so
 * this adds the created folders that hold no file yet, renames, moves,
 * copies, and deletes files and folders, uploads into the open folder or the
 * folder a file is dropped on, and makes later pages wait a moment so the
 * next-page spinner shows.
 */
function createSource(
  catalog: Catalog,
  api: S3Api,
): ObjectListSource<LibraryFile> {
  const source = memoryObjectSource(catalog.files, {
    getId: (file) => file.id,
    getFile: (file) => ({
      name: file.name,
      objectKey: fileObjectKey(file),
      size: file.size,
      contentType: file.type,
      updatedAt: file.updatedAt,
    }),
    getFolder: (file) => file.folder,
    pageSize: PAGE_SIZE,
    limits: LIMITS,
  });

  return {
    ...source,
    async query(input) {
      if (input.cursor) await delay(input.signal);
      const page = await source.query(input);
      if (!page.folders) return page;
      const search = input.search.toLowerCase();
      const listed = new Set(page.folders.map((folder) => folder.id));
      const extra = catalog
        .emptyFolders(input.parent)
        .filter((folder) => !listed.has(folder.id))
        .filter((folder) => folder.name.toLowerCase().includes(search));
      if (extra.length === 0) return page;
      const folders = [...page.folders, ...extra].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { numeric: true }),
      );
      if (input.sort?.field === "name" && input.sort.direction === "desc") {
        folders.reverse();
      }
      return { ...page, folders };
    },
    // Sent as `clientMetadata`. A real route reads it in `object()`.
    uploadOptions: (parent) => ({ clientMetadata: { folder: parent ?? "" } }),
    createFolder: async ({ parent, name }) =>
      catalog.createFolder(parent, name),
    renameFile: async ({ item, name }) => catalog.renameFile(item.id, name),
    renameFolder: async ({ folder, name }) =>
      catalog.renameFolder(folder.id, name),
    moveFile: async ({ item, parent }) => catalog.moveFile(item.id, parent),
    // The API stores the copy under a key of its own, as `POST /copy` does.
    copyFile: async ({ item, parent, name }) => {
      if (!api.copy) throw s3Error("FEATURE_DISABLED", { feature: "copy" });
      const copy = await api.copy({
        source: { route: "uploads", key: fileObjectKey(item) },
        name,
      });
      catalog.add({
        ...item,
        id: copy.key,
        key: copy.key,
        name,
        folder: parent,
        updatedAt: copy.lastModified ?? new Date().toISOString(),
      });
    },
    moveFolder: async ({ folder, parent }) =>
      catalog.moveFolder(folder.id, parent),
    // `listFolderKeys` comes from `memoryObjectSource`.
    deleteFolder: async ({ folder }) => catalog.deleteFolder(folder.id),
  };
}

function delay(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(abortError());
      return;
    }
    const timer = window.setTimeout(finish, PAGE_DELAY_MS);
    function finish() {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }
    function onAbort() {
      window.clearTimeout(timer);
      reject(abortError());
    }
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

function abortError() {
  return new DOMException("The operation was aborted.", "AbortError");
}

export function ObjectListDemo() {
  const [catalog] = useState(createCatalog);
  const api = useS3Api();
  const [source] = useState(() => createSource(catalog, api));
  const list = useObjectList(source);
  const selection = useObjectListSelection(list);
  const upload = useUpload({
    route: "uploads",
    maxFiles: 8,
    append: true,
    onSuccess: (result, file) => {
      rememberDemoFile(result.key, file);
      // The demo API echoes the request metadata, so the folder comes back.
      const folder = result.metadata.folder || null;
      catalog.add({
        id: result.key,
        key: result.key,
        name: result.name ?? file.name,
        folder,
        size: result.size,
        type: result.type || "application/octet-stream",
        updatedAt: result.lastModified ?? new Date().toISOString(),
      });
    },
  });
  // Fetches the bytes with progress, then saves them under the file's name.
  const download = useFetchDownload({ route: "uploads" });
  const remove = useDelete({
    route: "uploads",
    onSuccess: (_data, key) => catalog.remove(key),
  });

  // Share links for files and folders. In an app: `s3Client.useApi().share`.
  const [share] = useState(() => createDemoShareLinks());
  const [sharing, setSharing] = useState<ObjectListEntry<LibraryFile> | null>(
    null,
  );
  const links = useShareLinks(share, sharing ? shareTargetOf(sharing) : null);
  // Stable, so the rows do not redraw on every render.
  const renderActions = useCallback(
    (entry: ObjectListEntry<LibraryFile>) => (
      <ObjectListEntryMenu
        actions={[
          {
            label: "Share",
            icon: <Share2Icon />,
            onClick: () => setSharing(entry),
          },
        ]}
      />
    ),
    [],
  );

  return (
    <>
      <ObjectList
        list={list}
        selection={selection}
        upload={upload}
        download={download}
        // Files go out as share links, so the menu has Share, not Copy link.
        share={false}
        delete={remove}
        thumbnails={{ route: "uploads" }}
        preview={{ route: "uploads" }}
        renderActions={renderActions}
        className="mx-auto max-w-2xl"
        height="28rem"
      >
        <ObjectListHeader>
          <ObjectListSearch />
          <ObjectListSortMenu />
          <ObjectListViewToggle />
          <UploadTrigger size="sm" />
        </ObjectListHeader>
        <ObjectListUsage />
        <ObjectListUploadStatus />
        <ObjectListContent />
      </ObjectList>
      <ShareLinkDialog
        links={links}
        name={sharing?.name}
        open={sharing !== null}
        onOpenChange={(open) => {
          if (!open) setSharing(null);
        }}
      />
    </>
  );
}
