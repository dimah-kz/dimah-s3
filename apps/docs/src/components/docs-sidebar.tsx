"use client";

import type { ReactNode } from "react";
import type { Folder } from "fumadocs-core/page-tree";
import { TreeContextProvider, useTreeContext } from "fumadocs-ui/contexts/tree";
import { useSpaciousLayout } from "fumadocs-ui/layouts/spacious";
import {
  Sidebar,
  SidebarDrawer,
  type SidebarProps,
} from "fumadocs-ui/layouts/spacious/slots/sidebar";

// Fumadocs picks the first matching URL to decide which tab owns a page.
// Add shortcuts only to the Get Started sidebar, keeping the page tree used
// for tab selection, breadcrumbs and previous/next links unchanged.
function SidebarTree({ children }: { children: ReactNode }) {
  const { root, full } = useTreeContext();
  const { tabs } = useSpaciousLayout().props;
  const ui = tabs.find((tab) => tab.url === "/docs/ui")?.$folder;
  const position = root.children.findIndex(
    (node) => node.type === "page" && node.url === "/docs/i18n",
  );
  if (!ui || position < 0) return children;

  const shortcuts: Folder = {
    type: "folder",
    name: ui.name,
    icon: ui.icon,
    defaultOpen: false,
    children: ui.children,
  };
  const tree = {
    ...full,
    children: full.children.map((node) =>
      node === root
        ? { ...node, children: node.children.toSpliced(position, 0, shortcuts) }
        : node,
    ),
  };

  return <TreeContextProvider tree={tree}>{children}</TreeContextProvider>;
}

export function DocsSidebar(props: SidebarProps) {
  return (
    <SidebarTree>
      <Sidebar {...props} />
    </SidebarTree>
  );
}

export function DocsSidebarDrawer() {
  return (
    <SidebarTree>
      <SidebarDrawer />
    </SidebarTree>
  );
}
