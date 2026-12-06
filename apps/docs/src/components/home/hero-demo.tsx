import type { ReactNode } from "react";
import { SiReact, SiTypescript } from "@icons-pack/react-simple-icons";
import {
  CodeBlockTab,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
} from "fumadocs-ui/components/codeblock";
import { AnimateView } from "motion/react-animate-view";
import { CachedCode } from "@/components/home/cached-code";
import { HeroCodeTabs } from "@/components/home/hero-code-tabs";
import { LiveDemo } from "@/components/home/live-demo";
import { easeSmooth } from "@/lib/motion";

/**
 * The live demo's route from the server to the component, with the demo
 * route's real limits (`src/lib/demo-s3-api.ts`).
 */
const files = [
  {
    path: "lib/s3.ts",
    lang: "ts",
    code: `import { dimahS3, route, s3Error } from "@dimah-s3/server";
import { awsS3 } from "./aws-s3";
import { getSession } from "./auth";

export const s3 = dimahS3({
  client: awsS3,
  bucket: process.env.S3_BUCKET!,
  routes: {
    uploads: route({
      guard: async ({ request }) => {
        const session = await getSession(request);
        if (!session) throw s3Error("UNAUTHORIZED");
      },
      upload: {
        fileTypes: ["image/*", "application/pdf", "video/*"],
        maxFileSize: 75 * 1024 * 1024, // 75MB
      },
      download: true,
      delete: true,
    }),
  },
});`,
  },
  {
    path: "app/api/s3/[...s3]/route.ts",
    lang: "ts",
    code: `import { toNextJsHandler } from "@dimah-s3/server/next";
import { s3 } from "@/lib/s3";

export const { GET, POST, PUT, PATCH, DELETE } = toNextJsHandler(s3);`,
  },
  {
    path: "components/uploader.tsx",
    lang: "tsx",
    code: `"use client";

import { useUpload } from "@dimah-s3/react";
import { Upload, UploadDropzone } from "@dimah-s3/ui";

export function Uploader() {
  const upload = useUpload({ route: "uploads", maxFiles: 3 });

  return (
    <Upload upload={upload}>
      <UploadDropzone />
    </Upload>
  );
}`,
  },
] as const;

/** One line of a fumadocs code block: 0.8125rem type at text-sm's leading. */
const LINE_HEIGHT = "calc(0.8125rem * 1.25 / 0.875)";
/** The code area stays as tall as the longest file when the tab changes. */
const codeMinHeight = `calc(${Math.max(
  ...files.map((file) => file.code.split("\n").length),
)} * ${LINE_HEIGHT} + 1.75rem)`;

/**
 * The hero's product window, one card: the route's files in tabs on the
 * left, the live demo on the right. Below `lg` the demo comes first.
 */
export function HeroDemo() {
  return (
    <div className="relative grid overflow-hidden rounded-2xl border border-fd-border bg-fd-card shadow-[0_24px_64px_-24px_rgb(0_0_0/0.25)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] dark:shadow-[0_32px_96px_-24px_rgb(0_0_0/0.9)]">
      {/* A thin warm light along the top edge. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[8%] top-0 z-10 h-px bg-linear-to-r from-transparent via-fd-primary/80 to-transparent"
      />
      <div className="order-last min-w-0 border-t border-fd-border bg-fd-background lg:order-first lg:border-e lg:border-t-0">
        <HeroCodeTabs
          defaultValue={files[0].path}
          className="my-0 rounded-none border-0 bg-transparent"
        >
          <CodeBlockTabsList className="h-11 border-b border-fd-border">
            {files.map((file) => (
              <CodeBlockTabsTrigger
                key={file.path}
                value={file.path}
                title={file.path}
                className="px-2.5 text-[0.8125rem]"
              >
                {file.lang === "tsx" ? (
                  <SiReact aria-hidden title="" />
                ) : (
                  <SiTypescript aria-hidden title="" />
                )}
                {file.path.split("/").at(-1)}
              </CodeBlockTabsTrigger>
            ))}
          </CodeBlockTabsList>
          <AnimateView transition={{ duration: 0.25, ease: easeSmooth }}>
            <div className="grid" style={{ minHeight: codeMinHeight }}>
              {files.map((file) => (
                <CodeBlockTab
                  key={file.path}
                  value={file.path}
                  className="flex flex-col"
                >
                  <CachedCode
                    code={file.code}
                    lang={file.lang}
                    className="m-0 flex-1 rounded-none bg-transparent"
                  />
                </CodeBlockTab>
              ))}
            </div>
          </AnimateView>
        </HeroCodeTabs>
      </div>
      <section
        aria-labelledby="live-demo-title"
        className="flex min-w-0 flex-col"
      >
        <PaneHeader>
          <h2
            id="live-demo-title"
            className="inline-flex items-center gap-2 font-medium text-fd-foreground"
          >
            {/* A live light: a dot with a ring that pings out of it. */}
            <span aria-hidden className="relative flex size-1.5">
              <span className="absolute inset-0 rounded-full bg-emerald-500 opacity-75 motion-safe:animate-ping" />
              <span className="relative size-1.5 rounded-full bg-emerald-500" />
            </span>
            Live demo
          </h2>
        </PaneHeader>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <LiveDemo />
        </div>
      </section>
    </div>
  );
}

function PaneHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-3 border-b border-fd-border px-4 text-[0.8125rem] text-fd-muted-foreground">
      {children}
    </div>
  );
}
