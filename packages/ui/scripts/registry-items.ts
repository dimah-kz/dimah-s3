import type { Registry } from "shadcn/schema";

type RegistryItem = Registry["items"][number];
type RegistryFile = NonNullable<RegistryItem["files"]>[number];

/**
 * One source file of an item. `path` is relative to `packages/ui/src/`
 * (`@/` in source), and the target keeps it under the matching shadcn
 * placeholder (`@components/`, `@hooks/`, `@lib/`).
 */
function sourceFile(
  path: string,
  type: RegistryFile["type"] = "registry:component",
): RegistryFile {
  return { path, type, target: `@${path}` };
}

/** The files of several groups, each path once, in first-seen order. */
function files(
  ...groups: readonly (readonly RegistryFile[])[]
): RegistryFile[] {
  const byPath = new Map<string, RegistryFile>();
  for (const file of groups.flat()) {
    if (!byPath.has(file.path)) byPath.set(file.path, file);
  }
  return [...byPath.values()];
}

const circleProgressFile = sourceFile(
  "components/dimah-s3/attachment/circle-progress.tsx",
);

const fileNameFile = sourceFile("components/dimah-s3/attachment/file-name.tsx");

const attachmentFiles: RegistryFile[] = [
  sourceFile("components/dimah-s3/attachment/file-attachment.tsx"),
  sourceFile("components/dimah-s3/attachment/status-attachment.tsx"),
  circleProgressFile,
  sourceFile("components/dimah-s3/attachment/dismiss-attachment-action.tsx"),
  fileNameFile,
  sourceFile("components/dimah-s3/attachment/file-type-glyph.tsx"),
  sourceFile("components/dimah-s3/attachment/folder-glyph.tsx"),
  sourceFile("lib/attachment-layout.ts", "registry:lib"),
];

const toastOwnerFile = sourceFile("hooks/use-toast-owner.ts", "registry:hook");

/** File lines, sizes and wrapping messages inside toasts. */
const toastContentFiles: RegistryFile[] = [
  sourceFile("lib/toast-content.tsx", "registry:lib"),
  fileNameFile,
];

/** `Upload` reads the ObjectList context to upload into the open folder. */
const uploadRootFiles: RegistryFile[] = [
  sourceFile("components/dimah-s3/upload/upload.tsx"),
  sourceFile("components/dimah-s3/list/object-list-context.tsx"),
  sourceFile("lib/folder-upload.ts", "registry:lib"),
];

const uploadPartFiles: RegistryFile[] = [
  sourceFile("components/dimah-s3/upload/upload-trigger.tsx"),
  sourceFile("components/dimah-s3/upload/upload-dropzone.tsx"),
  sourceFile("components/dimah-s3/upload/upload-status.tsx"),
  sourceFile("components/dimah-s3/upload/upload-file-list.tsx"),
  sourceFile("components/dimah-s3/upload/upload-toasts.tsx"),
  ...toastContentFiles,
  sourceFile("hooks/use-paste-files.ts", "registry:hook"),
  sourceFile("hooks/use-own-drag.ts", "registry:hook"),
  sourceFile("lib/upload-hints.ts", "registry:lib"),
  sourceFile("lib/is-field-target.ts", "registry:lib"),
];

/** The whole upload family, with the attachments its status parts draw. */
const uploadFamilyFiles: RegistryFile[] = [
  ...uploadRootFiles,
  ...uploadPartFiles,
  ...attachmentFiles,
  toastOwnerFile,
];

const objectImageFile = sourceFile(
  "components/dimah-s3/preview/object-image.tsx",
);

const downloadFiles: RegistryFile[] = [
  sourceFile("components/dimah-s3/download/download.tsx"),
  sourceFile("components/dimah-s3/download/download-trigger.tsx"),
  sourceFile("components/dimah-s3/download/download-progress.tsx"),
  sourceFile("components/dimah-s3/download/download-toasts.tsx"),
  ...toastContentFiles,
];

/** `ObjectPreview` and its dialog, with the Download button they offer. */
const previewFiles: RegistryFile[] = [
  sourceFile("components/dimah-s3/preview/object-preview.tsx"),
  sourceFile("components/dimah-s3/preview/object-preview-frame.tsx"),
  sourceFile("components/dimah-s3/preview/object-preview-dialog.tsx"),
  sourceFile("components/dimah-s3/attachment/file-type-glyph.tsx"),
  sourceFile("components/dimah-s3/download/download.tsx"),
  sourceFile("components/dimah-s3/download/download-trigger.tsx"),
  sourceFile("lib/is-field-target.ts", "registry:lib"),
];

const deleteFiles: RegistryFile[] = [
  sourceFile("components/dimah-s3/delete/delete.tsx"),
  sourceFile("components/dimah-s3/delete/delete-trigger.tsx"),
  sourceFile("components/dimah-s3/delete/delete-confirm-dialog.tsx"),
  sourceFile("components/dimah-s3/delete/delete-toasts.tsx"),
  sourceFile("lib/isolate-text.ts", "registry:lib"),
  ...toastContentFiles,
];

const objectListFiles: RegistryFile[] = [
  sourceFile("components/dimah-s3/list/object-list.tsx"),
  sourceFile("components/dimah-s3/list/object-list-header.tsx"),
  sourceFile("components/dimah-s3/list/object-list-breadcrumb.tsx"),
  sourceFile("components/dimah-s3/list/object-list-controls.tsx"),
  sourceFile("components/dimah-s3/list/object-list-search.tsx"),
  sourceFile("components/dimah-s3/list/object-list-content.tsx"),
  sourceFile("components/dimah-s3/list/object-list-entry.tsx"),
  sourceFile("components/dimah-s3/list/object-list-states.tsx"),
  sourceFile("components/dimah-s3/list/object-list-usage.tsx"),
  sourceFile("components/dimah-s3/list/object-list-upload.tsx"),
  sourceFile("components/dimah-s3/list/object-list-entry-menu.tsx"),
  sourceFile("components/dimah-s3/list/object-list-rename.tsx"),
  sourceFile("components/dimah-s3/list/object-list-delete.tsx"),
  sourceFile("components/dimah-s3/list/object-list-move.tsx"),
  sourceFile("components/dimah-s3/list/object-list-preview.tsx"),
  sourceFile("components/dimah-s3/list/object-list-feedback.tsx"),
  sourceFile(
    "components/dimah-s3/list/object-list-commands.ts",
    "registry:hook",
  ),
  sourceFile(
    "components/dimah-s3/list/object-list-keyboard.ts",
    "registry:hook",
  ),
  sourceFile("hooks/use-share-expiry-label.ts", "registry:hook"),
  sourceFile("hooks/use-in-view.ts", "registry:hook"),
];

const announcerFile = sourceFile("hooks/use-announcer.tsx", "registry:hook");

const shareLinkDialogFiles: RegistryFile[] = [
  sourceFile("components/dimah-s3/share/share-link-dialog.tsx"),
  sourceFile("components/dimah-s3/share/share-link-fields.tsx"),
  announcerFile,
  sourceFile("lib/isolate-text.ts", "registry:lib"),
];

/**
 * The share components need `@dimah-s3/share/react` (2.2.0), and the
 * dialog sends `expiresIn`, which `share()` takes since 2.3.0.
 */
const shareDependency = "@dimah-s3/share@^2.3.0";

/**
 * The `@dimah-s3/*` packages the copied source imports, with a range: a
 * bare name installs the `latest` dist-tag, which can be another major.
 * This range takes every 2.x release and the 2.0.0 prereleases, so it
 * never needs editing.
 */
const dimahS3Dependencies = [
  "@dimah-s3/core@^2.0.0-beta.0",
  "@dimah-s3/react@^2.0.0-beta.0",
] as const;

const componentDependencies = [
  ...dimahS3Dependencies,
  "@fuma-translate/react",
  "cn",
  "lucide-react",
] as const;

/** `useObjectPreview` is new in `@dimah-s3/react` 2.7.0. */
const previewReactDependency = "@dimah-s3/react@^2.7.0";

/** `dependencies` with the `@dimah-s3/react` range the preview files need. */
function withPreviewReact(dependencies: readonly string[]): string[] {
  return dependencies.map((dependency) =>
    dependency.startsWith("@dimah-s3/react@")
      ? previewReactDependency
      : dependency,
  );
}

/** Theme tokens that `--dimah-s3-*` and the `*-dimah-s3-*` utilities cover. */
const themeTokens = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "primary",
  "muted",
  "muted-foreground",
  "border",
  "ring",
  "destructive",
  "success",
  "warning",
] as const;

type ThemeToken = (typeof themeTokens)[number];

/** Fallback colors for tokens that most shadcn themes do not define. */
const fallbacks = {
  light: {
    success: "oklch(0.627 0.194 149.214)",
    warning: "oklch(0.769 0.188 70.08)",
  },
  dark: {
    success: "oklch(0.723 0.219 149.579)",
    warning: "oklch(0.828 0.189 84.429)",
  },
} as const satisfies Record<
  "light" | "dark",
  Partial<Record<ThemeToken, string>>
>;

/** `--dimah-s3-<token>-default`: plain colors, so they inherit at any depth. */
function fallbackDefaults(
  mode: keyof typeof fallbacks,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(fallbacks[mode]).map(([token, color]) => [
      `dimah-s3-${token}-default`,
      color,
    ]),
  );
}

/** The token, then the shadcn variable, then the plain default if any. */
function tokenChain(token: ThemeToken): string {
  const shadcn =
    token in fallbacks.light
      ? `var(--${token}, var(--dimah-s3-${token}-default))`
      : `var(--${token})`;
  return `var(--dimah-s3-${token}, ${shadcn})`;
}

/**
 * The same tokens as `css/shadcn.css`. The `--dimah-s3-*` tokens are unset by
 * default: `theme` maps each `color-dimah-s3-*` utility (Tailwind v4
 * `@theme inline`) onto the token with the shadcn variable as its fallback,
 * so the chain resolves on the element that uses it and a nested `.dark` or
 * theme class reaches the components inside it. `light` and `dark` hold only
 * the plain `*-default` colors behind `success` and `warning`.
 */
export const componentCssVars = {
  light: fallbackDefaults("light"),
  dark: fallbackDefaults("dark"),
  theme: Object.fromEntries(
    themeTokens.map((token) => [`color-dimah-s3-${token}`, tokenChain(token)]),
  ),
} satisfies RegistryItem["cssVars"];

const toastRegistryDependencies = ["button", "toast"] as const;

/** The stock primitives `ObjectList` and its parts draw. */
const objectListRegistryDependencies = [
  "alert-dialog",
  "attachment",
  "breadcrumb",
  "button",
  "checkbox",
  "dialog",
  "dropdown-menu",
  "empty",
  "input",
  "input-group",
  "label",
  "skeleton",
  "spinner",
  "toast",
  "toggle-group",
  "tooltip",
] as const;

const installMeta = {
  dependencies: [...componentDependencies],
  cssVars: componentCssVars,
};

/** For items that ship `attachment/file-type-glyph.tsx`. */
const glyphInstallMeta = {
  ...installMeta,
  dependencies: [...componentDependencies, "react-file-icon"],
  devDependencies: ["@types/react-file-icon"],
};

export const components: Registry["items"] = [
  {
    name: "file-attachment",
    type: "registry:component",
    title: "Attachment",
    description:
      "FileAttachment and StatusAttachment rows, file type and folder glyphs, and a progress ring for upload, download, and delete feedback.",
    ...glyphInstallMeta,
    // Stock shadcn Attachment primitive (not this item).
    registryDependencies: ["attachment"],
    files: [...attachmentFiles],
  },
  {
    name: "upload",
    type: "registry:component",
    title: "Upload",
    description:
      "Composable upload family: Upload root, trigger button, dropzone with the progress inside, status and file list as rows or a grid, paste, and toasts.",
    ...glyphInstallMeta,
    registryDependencies: [
      ...toastRegistryDependencies,
      "tooltip",
      "attachment",
    ],
    files: [...uploadFamilyFiles],
  },
  {
    name: "upload-field",
    type: "registry:component",
    title: "Upload Field",
    description:
      "Form field whose value is the keys of the files uploaded through it, with the upload family to fill it.",
    ...glyphInstallMeta,
    registryDependencies: [
      ...toastRegistryDependencies,
      "tooltip",
      "attachment",
    ],
    files: files(
      [
        sourceFile("components/dimah-s3/upload/upload-field.tsx"),
        sourceFile("hooks/use-file-preview.ts", "registry:hook"),
      ],
      uploadFamilyFiles,
    ),
  },
  {
    name: "avatar-upload",
    type: "registry:component",
    title: "Avatar Upload",
    description:
      "Round image button that uploads a new picture, with a preview, a progress ring, and live status.",
    ...installMeta,
    files: files(
      [sourceFile("components/dimah-s3/upload/avatar-upload.tsx")],
      uploadRootFiles,
      [objectImageFile, circleProgressFile, toastOwnerFile],
    ),
  },
  {
    name: "object-image",
    type: "registry:component",
    title: "Object Image",
    description:
      "Image that loads an S3 object through a presigned URL and refreshes it before it expires.",
    ...installMeta,
    dependencies: [...dimahS3Dependencies],
    files: [objectImageFile],
  },
  {
    name: "object-card",
    type: "registry:component",
    title: "Object Card",
    description:
      "Card for one stored object with download and delete actions, its download progress, and a deleting state.",
    ...glyphInstallMeta,
    registryDependencies: [
      ...toastRegistryDependencies,
      "tooltip",
      "alert-dialog",
      "attachment",
    ],
    files: files(
      [sourceFile("components/dimah-s3/preview/object-card.tsx")],
      attachmentFiles,
      downloadFiles,
      deleteFiles,
      [toastOwnerFile],
    ),
  },
  {
    name: "object-preview",
    type: "registry:component",
    title: "Object Preview",
    description:
      "Preview of a stored object without saving it: image, video, audio, the browser's PDF viewer, or the start of a text file, inline or in a dialog with Previous and Next.",
    ...glyphInstallMeta,
    dependencies: withPreviewReact(glyphInstallMeta.dependencies),
    registryDependencies: ["button", "dialog", "empty", "spinner", "tooltip"],
    files: files(previewFiles),
  },
  {
    name: "download",
    type: "registry:component",
    title: "Download",
    description:
      "Composable download family: Download root, trigger button, progress, and toasts.",
    ...installMeta,
    registryDependencies: [...toastRegistryDependencies, "tooltip"],
    files: files(downloadFiles, [toastOwnerFile]),
  },
  {
    name: "delete",
    type: "registry:component",
    title: "Delete",
    description:
      "Composable delete family: Delete root with its confirm dialog, trigger button, and toasts.",
    ...installMeta,
    registryDependencies: [
      ...toastRegistryDependencies,
      "tooltip",
      "alert-dialog",
    ],
    files: files(deleteFiles, [toastOwnerFile]),
  },
  {
    name: "object-list",
    type: "registry:component",
    title: "Object List",
    description:
      "Composable file and folder browser: list and grid views, search, sort, folders, selection with bulk move and delete, drop upload with folders, image thumbnails, a file preview dialog, and a file menu.",
    ...glyphInstallMeta,
    dependencies: withPreviewReact(glyphInstallMeta.dependencies),
    registryDependencies: [...objectListRegistryDependencies],
    files: files(
      objectListFiles,
      [objectImageFile],
      previewFiles,
      uploadFamilyFiles,
      downloadFiles,
      deleteFiles,
    ),
  },
  {
    name: "share-link-dialog",
    type: "registry:component",
    title: "Share Link Dialog",
    description:
      "Owner dialog for the share links of one file or folder: create a link with a lifetime, password, download limit, and note, copy it, and change or turn off its links.",
    ...installMeta,
    dependencies: [...componentDependencies, shareDependency],
    registryDependencies: [
      "alert",
      "alert-dialog",
      "badge",
      "button",
      "checkbox",
      "dialog",
      "empty",
      "field",
      "input",
      "item",
      "select",
      "spinner",
    ],
    files: [...shareLinkDialogFiles],
  },
  {
    name: "shared-view",
    type: "registry:component",
    title: "Shared View",
    description:
      "The page a share link opens: password form, the shared file with its download, or the shared folder in a read-only Object List, and a message for a link that does not open.",
    ...glyphInstallMeta,
    dependencies: [
      ...withPreviewReact(glyphInstallMeta.dependencies),
      shareDependency,
    ],
    registryDependencies: [
      ...objectListRegistryDependencies,
      "alert",
      "field",
      "item",
    ],
    files: files(
      [sourceFile("components/dimah-s3/share/shared-view.tsx"), announcerFile],
      objectListFiles,
      [objectImageFile],
      previewFiles,
      uploadFamilyFiles,
      downloadFiles,
      deleteFiles,
    ),
  },
];
