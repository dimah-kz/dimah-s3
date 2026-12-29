import { SiReact, SiTypescript } from "@icons-pack/react-simple-icons";
import {
  CodeBlockTab,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
} from "fumadocs-ui/components/codeblock";
import { AnimateView } from "motion/react-animate-view";
import { LockKeyhole } from "lucide-react";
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
const codeHeight = `calc(${Math.max(
  ...files.map((file) => file.code.split("\n").length),
)} * ${LINE_HEIGHT} + 1.75rem)`;

export function HeroDemo() {
  return (
    <section
      aria-labelledby="live-demo-title"
      className="hero-demo-rim relative mx-auto w-full max-w-lg min-w-0 rounded-2xl border border-fd-foreground/10 bg-card shadow-[0_12px_42px_-20px_rgb(0_0_0/0.24),0_2px_6px_rgb(0_0_0/0.04)] md:landscape:after:hidden lg:landscape:me-0 dark:bg-fd-card dark:shadow-[0_16px_48px_-20px_rgb(0_0_0/0.6)]"
    >
      <div className="flex items-center justify-between border-b border-fd-border py-3 ps-5 pe-3.5 sm:ps-6 sm:pe-4">
        <h2
          id="live-demo-title"
          className="inline-flex items-center gap-2.5 text-sm font-medium"
        >
          <span
            aria-hidden
            className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10"
          />
          Live demo
        </h2>
        <HeroCodeTabs defaultValue={files[0].path}>
          <CodeBlockTabsList
            aria-label="Example files"
            className="h-11 border-b border-fd-border"
          >
            {files.map((file) => (
              <CodeBlockTabsTrigger
                key={file.path}
                value={file.path}
                title={file.path}
                className="gap-1.5 px-2 text-xs sm:px-3 sm:text-sm"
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
            <div
              className="grid grid-rows-1"
              style={{ height: `min(${codeHeight}, 100dvh - 10rem)` }}
            >
              {files.map((file) => (
                <CodeBlockTab
                  key={file.path}
                  value={file.path}
                  data-landing-cta="Copy code example"
                  className="flex min-h-0 min-w-0 flex-col"
                >
                  <CachedCode
                    code={file.code}
                    lang={file.lang}
                    className="m-0 flex-1 rounded-none bg-transparent [&_.fd-scroll-container]:h-full [&_pre]:w-full [&_pre]:wrap-anywhere [&_pre]:whitespace-pre-wrap"
                  />
                </CodeBlockTab>
              ))}
            </div>
          </AnimateView>
        </HeroCodeTabs>
      </div>
      <div className="p-4 sm:p-5">
        <LiveDemo />
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-fd-muted-foreground">
          <LockKeyhole aria-hidden className="size-3.5" />
          Files stay in your browser
        </p>
      </div>
    </section>
  );
}
