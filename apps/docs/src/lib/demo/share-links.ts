import { fileNameFromKey } from "@dimah-s3/core";
import type {
  ShareClientLink,
  ShareClientTarget,
  ShareLinkSettingsInput,
  ShareTargetInput,
} from "@dimah-s3/share/client";
import type { ShareLinksActions } from "@dimah-s3/share/react";

const DAY = 86_400_000;
const DELAY_MS = 250;

/** Options of {@link createDemoShareLinks}. */
export type DemoShareLinksOptions = {
  /**
   * Settings of the links a target already has, such as a label or a
   * download count. Called once per target, when its links first load.
   */
  initialLinks?: (target: ShareTargetInput) => Partial<ShareClientLink>[];
};

/**
 * The link actions of `api.share` over in-memory lists, one per target, so
 * a demo needs no server. Links point at `app.example.com` and open
 * nothing. The clock is read in the calls, never while rendering.
 */
export function createDemoShareLinks({
  initialLinks,
}: DemoShareLinksOptions = {}): ShareLinksActions {
  const lists = new Map<string, ShareClientLink[]>();
  let next = 0;
  const wait = () => new Promise((resolve) => setTimeout(resolve, DELAY_MS));

  /** The target's links, seeded on first use. */
  function linksOf(target: ShareTargetInput) {
    const id = targetId(target);
    let links = lists.get(id);
    if (!links) {
      links = (initialLinks?.(target) ?? []).map((settings) =>
        demoLink(target, settings),
      );
      lists.set(id, links);
    }
    return links;
  }

  function demoLink(
    target: ShareTargetInput,
    settings: Partial<ShareClientLink>,
  ): ShareClientLink {
    const id = `link-${++next}`;
    const now = new Date().toISOString();
    return {
      id,
      token: `demo-${id}`,
      url: `https://app.example.com/s/demo-${id}`,
      status: "active",
      target: clientTarget(target),
      label: null,
      passwordProtected: false,
      expiresAt: new Date(Date.now() + 7 * DAY).toISOString(),
      maxDownloads: null,
      downloadCount: 0,
      viewCount: 0,
      lastAccessedAt: null,
      revokedAt: null,
      createdAt: now,
      updatedAt: now,
      ...settings,
    };
  }

  /** The list and the link with this id. */
  function find(id: string) {
    for (const links of lists.values()) {
      const link = links.find((row) => row.id === id);
      if (link) return { links, link };
    }
    throw new Error(`No demo share link ${id}`);
  }

  return {
    async listLinks(input = {}) {
      await wait();
      const links = input.target
        ? linksOf(input.target)
        : [...lists.values()].flat();
      return { links: [...links], nextCursor: null };
    },
    async createLink({ target, ...input }) {
      await wait();
      const link = demoLink(target, {
        label: input.label ?? null,
        passwordProtected: Boolean(input.password),
        maxDownloads: input.maxDownloads ?? null,
        expiresAt: expiresAt(input),
      });
      linksOf(target).unshift(link);
      return { link };
    },
    async updateLink({ id, ...input }) {
      await wait();
      const { links, link: current } = find(id);
      const link: ShareClientLink = {
        ...current,
        ...(input.label !== undefined && { label: input.label }),
        ...(input.maxDownloads !== undefined && {
          maxDownloads: input.maxDownloads,
        }),
        ...((input.expiresAt !== undefined ||
          input.expiresIn !== undefined) && { expiresAt: expiresAt(input) }),
        ...(input.password !== undefined && {
          passwordProtected: input.password !== null,
        }),
        updatedAt: new Date().toISOString(),
      };
      links[links.indexOf(current)] = link;
      return { link };
    },
    async revokeLink({ id }) {
      await wait();
      const { links, link } = find(id);
      links.splice(links.indexOf(link), 1);
      const revokedAt = new Date().toISOString();
      return { link: { ...link, status: "revoked", revokedAt } };
    },
  };
}

function targetId(target: ShareTargetInput) {
  return target.type === "object"
    ? `object:${target.key}`
    : `folder:${target.folderId}`;
}

/** The target as the owner sees it. Folder ids are paths in the demos. */
function clientTarget(target: ShareTargetInput): ShareClientTarget {
  if (target.type === "object") {
    return {
      type: "object",
      id: target.key,
      key: target.key,
      name: fileNameFromKey(target.key) ?? target.key,
      available: true,
    };
  }
  const { folderId } = target;
  return {
    type: "folder",
    id: folderId,
    name: folderId.slice(folderId.lastIndexOf("/") + 1),
    path: folderId,
    available: true,
  };
}

/** The expiry an input asks for: a lifetime, a date, or none. */
function expiresAt(input: ShareLinkSettingsInput) {
  if (input.expiresIn !== undefined) {
    return new Date(Date.now() + input.expiresIn * 1000).toISOString();
  }
  if (input.expiresAt === undefined || input.expiresAt === null) return null;
  return new Date(input.expiresAt).toISOString();
}
