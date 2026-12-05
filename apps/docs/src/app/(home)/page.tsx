import {
  ArrowRight,
  BadgeCheck,
  Bot,
  KeyRound,
  Puzzle,
  Package,
  Server,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { AuthorQuote } from "@/components/author-quote";
import { DemoS3Provider } from "@/components/demo-s3-provider";
import { ObjectListDemo } from "@/components/demos/object-list-demo";
import { CodeShowcase } from "@/components/home/code-showcase";
import { InstallTabs } from "@/components/home/install-tabs";
import { LiveDemo } from "@/components/home/live-demo";
import { Logo } from "@/components/logo";
import { siteAuthor } from "@/lib/author";
import {
  appName,
  githubRepoUrl,
  npmPackageUrls,
  siteHook,
  siteSlogan,
  siteTagline,
  xProfileUrl,
} from "@/lib/shared";

const githubUrl = githubRepoUrl();

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const principles: {
  icon: LucideIcon;
  title: string;
  body: string;
  href: string;
}[] = [
  {
    icon: KeyRound,
    title: "Your bucket, your keys",
    body: "Files stay in your bucket. S3 credentials never leave your server.",
    href: "/docs/server/security",
  },
  {
    icon: Server,
    title: "The server decides",
    body: "The browser sends a route name. Your server picks the key, runs your guards, and signs.",
    href: "/docs/server/routes",
  },
  {
    icon: BadgeCheck,
    title: "Trust S3, not the browser",
    body: "Size and type come from HeadObject. A signed ticket locks the key, route, and size.",
    href: "/docs/server/upload-tickets",
  },
  {
    icon: Package,
    title: "Built on AWS SDK v3",
    body: "Pass your own S3Client for Amazon S3, R2, MinIO, or any compatible store.",
    href: "/docs/providers",
  },
  {
    icon: Puzzle,
    title: "Plugins for the rest",
    body: "Database records and share links are plugins. Write your own with endpoints, hooks, and a typed client.",
    href: "/docs/server/plugins",
  },
  {
    icon: Bot,
    title: "Ready for coding agents",
    body: "Every page in Markdown, docs inside the package, and a skill for your agent.",
    href: "/docs#for-coding-agents",
  },
];

/** The slogan on two lines, from " for " on in the muted color. */
function HeroHeading() {
  const at = siteSlogan.indexOf(" for ");
  if (at === -1) return siteSlogan;

  return (
    <>
      <span className="sm:block">{siteSlogan.slice(0, at)}</span>{" "}
      <span className="text-fd-muted-foreground sm:block">
        {siteSlogan.slice(at + 1)}
      </span>
    </>
  );
}

function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[calc(100svh-var(--fd-banner-height,0px)-3.5rem)] flex-col justify-center"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-14 -z-10 h-128 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--color-fd-primary)_10%,transparent),transparent_70%)]"
      />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-6 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] xl:gap-16">
        <div className="max-w-xl">
          <Link
            href="/docs#if-you-know-better-auth"
            className="group mb-6 inline-flex items-center gap-1.5 rounded-full border border-fd-border bg-fd-card/60 px-3 py-1 text-xs font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
          >
            {siteHook}
            <ArrowRight
              aria-hidden
              strokeWidth={1.75}
              className="size-3 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            />
          </Link>
          <h1
            id="hero-heading"
            className="text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.035em] text-balance sm:text-5xl lg:text-[2.875rem] xl:text-[3.25rem]"
          >
            <HeroHeading />
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-pretty text-fd-muted-foreground">
            {siteTagline}. Upload, download, delete, browse, and share files,
            built on AWS SDK v3, with React hooks and shadcn UI.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/docs"
              className="group inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-fd-primary px-4 text-sm font-medium text-fd-primary-foreground transition-colors hover:bg-fd-primary/90"
            >
              Get started
              <ArrowRight
                aria-hidden
                strokeWidth={1.75}
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-fd-border px-4 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-accent"
            >
              <SiGithub aria-hidden color="currentColor" className="size-4" />
              GitHub
            </a>
          </div>
        </div>
        <div className="w-full min-w-0 lg:justify-self-end">
          <LiveDemo />
        </div>
      </div>
    </section>
  );
}

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="border-t border-fd-border">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id={id}
            className="text-3xl font-semibold tracking-tight text-balance"
          >
            {title}
          </h2>
          {description ? (
            <p className="mt-3 text-base leading-7 text-pretty text-fd-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}

/**
 * The heart of "Why I built dimah-s3" from the Introduction, as a pull quote:
 * where the idea comes from in muted ink, then what it means in full.
 */
function Story() {
  return (
    <section
      aria-labelledby="story-heading"
      className="border-t border-fd-border"
    >
      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-28">
        <h2
          id="story-heading"
          className="mb-8 text-center text-sm font-medium text-fd-muted-foreground"
        >
          Why I built dimah-s3
        </h2>
        <AuthorQuote size="lg">
          <p>
            <span className="text-fd-muted-foreground">
              dimah-s3 brings the Better Auth architecture to files.
            </span>{" "}
            You keep your bucket, and dimah-s3 defines the standard file backend
            on top of it.
          </p>
        </AuthorQuote>
        <div className="mt-8 flex justify-center">
          <Link
            href="/docs#why-i-built-dimah-s3"
            className="group inline-flex items-center gap-1 text-sm font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
          >
            Read the story
            <ArrowRight
              aria-hidden
              strokeWidth={1.75}
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <Hero />

      <Story />

      <Section
        id="files-heading"
        title="A file browser for your bucket"
        description="Folders, search, previews, share links, and bulk delete."
      >
        <DemoS3Provider>
          {/* The docs demo caps its width; here it takes the section's. */}
          <div className="mx-auto max-w-4xl *:max-w-none">
            <ObjectListDemo />
          </div>
        </DemoS3Provider>
      </Section>

      <Section
        id="how-heading"
        title="Your server signs. The browser uploads."
        description="One route on the server, one hook in React. Hono, Express, Fastify, Elysia, SvelteKit, and Node work the same way."
      >
        <div className="mx-auto max-w-3xl">
          <CodeShowcase />
        </div>
      </Section>

      <Section
        id="principles-heading"
        title="Built on a few rules"
        description="The same rules hold from the first upload to the last share link."
      >
        <ul className="grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {principles.map((principle) => (
            <li key={principle.title}>
              <Link href={principle.href} className="group block">
                <principle.icon
                  aria-hidden
                  strokeWidth={1.75}
                  className="size-5 text-fd-foreground"
                />
                <h3 className="mt-4 inline-flex items-center gap-1.5 font-medium">
                  {principle.title}
                  <ArrowRight
                    aria-hidden
                    strokeWidth={1.75}
                    className="size-3.5 text-fd-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 rtl:rotate-180"
                  />
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-fd-muted-foreground">
                  {principle.body}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="start-heading"
        title="Start a new project"
        description="Scaffold a full-stack app with S3 routes and UI already set up."
      >
        <div className="mx-auto flex max-w-md flex-col items-center gap-6">
          <InstallTabs className="w-full" />
          <Link
            href="/docs/quickstart#manual-installation"
            className="group inline-flex items-center gap-1 text-sm font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
          >
            Or add it to an existing app
            <ArrowRight
              aria-hidden
              strokeWidth={1.75}
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            />
          </Link>
        </div>
      </Section>

      <footer className="border-t border-fd-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-fd-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="font-medium text-fd-foreground">{appName}</span>
            <span aria-hidden>·</span>
            <span>MIT License</span>
            <span aria-hidden>·</span>
            <span>
              By{" "}
              <a
                href={siteAuthor.url}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-fd-foreground"
              >
                {siteAuthor.name}
              </a>
            </span>
          </div>
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <Link
              href="/docs"
              className="transition-colors hover:text-fd-foreground"
            >
              Docs
            </Link>
            <Link
              href="/blog"
              className="transition-colors hover:text-fd-foreground"
            >
              Blog
            </Link>
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-fd-foreground"
            >
              GitHub
            </a>
            <a
              href={npmPackageUrls[0]}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-fd-foreground"
            >
              npm
            </a>
            <a
              href={xProfileUrl}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-fd-foreground"
            >
              X
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
