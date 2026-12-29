import { HomeLayout } from "fumadocs-ui/layouts/home";
import { Spotlight } from "@/components/spotlight";
import { baseOptions } from "@/lib/layout.shared";

export default function Layout({ children }: LayoutProps<"/">) {
  const base = baseOptions();

  return (
    <HomeLayout
      {...base}
      nav={{ ...base.nav, transparentMode: "top" }}
      className="relative isolate [--fd-layout-width:71rem] [&>header>nav]:border-fd-foreground/5"
    >
      <Spotlight />
      {children}
    </HomeLayout>
  );
}
