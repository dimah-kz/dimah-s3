import type { CSSProperties } from "react";
import { source } from "@/lib/source";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
import { SidebarProvider } from "fumadocs-ui/layouts/spacious/slots/sidebar";
import { getLayoutTabs } from "fumadocs-ui/layouts/shared";
import { DocsSidebar, DocsSidebarDrawer } from "@/components/docs-sidebar";
import { baseOptions } from "@/lib/layout.shared";
import { getSection } from "@/lib/source/navigation";

export default function Layout({ children }: LayoutProps<"/docs">) {
  const base = baseOptions();
  const tree = source.getPageTree();

  // The spacious layout is a client component, so the tabs are built here and
  // passed as data: a `transform` function cannot cross to the client.
  const tabs = getLayoutTabs(tree, {
    transform(option, node) {
      const meta = source.getNodeMeta(node);
      if (!meta || !node.icon) return option;
      const color = `var(--${getSection(meta.path)}-color, var(--color-fd-foreground))`;

      return {
        ...option,
        icon: (
          <div
            className="size-full text-(--tab-color) [&_svg]:size-full"
            style={
              {
                "--tab-color": color,
              } as CSSProperties
            }
          >
            {node.icon}
          </div>
        ),
      };
    },
  });

  return (
    <DocsLayout
      {...base}
      tree={tree}
      tabs={tabs}
      slots={{
        sidebar: {
          provider: SidebarProvider,
          main: DocsSidebar,
          drawer: DocsSidebarDrawer,
        },
      }}
    >
      {children}
    </DocsLayout>
  );
}
