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
import { AuthorQuote } from "@/components/author-quote";
import { DemoS3Provider } from "@/components/demo-s3-provider";
import { ObjectListDemo } from "@/components/demos/object-list-demo";
import { Hero } from "@/components/home/hero";
import { InstallTabs } from "@/components/home/install-tabs";
import { Logo } from "@/components/logo";
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal";
import { siteAuthor } from "@/lib/author";
import {
  appName,
  githubRepoUrl,
  npmPackageUrls,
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

function Section({
  labelledBy,
  children,
}: {
  labelledBy: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={labelledBy} className="border-t border-fd-border">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-28">
        {children}
      </div>
    </section>
  );
}

/** A section's label in the brand color, then its title, revealed in turn. */
function SectionHeading({
  id,
  eyebrow,
  title,
}: {
  id: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <RevealGroup className="mx-auto max-w-2xl text-center">
      <RevealItem>
        <p className="text-sm font-medium text-fd-primary">{eyebrow}</p>
      </RevealItem>
      <RevealItem>
        <h2
          id={id}
          className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-balance sm:text-4xl"
        >
          {title}
        </h2>
      </RevealItem>
    </RevealGroup>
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
        {/* The label, the quote, then the link, one after another. */}
        <RevealGroup gap={0.15}>
          <RevealItem>
            <h2
              id="story-heading"
              className="mb-8 text-center text-sm font-medium text-fd-muted-foreground"
            >
              Why I built dimah-s3
            </h2>
          </RevealItem>
          <RevealItem>
            <AuthorQuote size="lg">
              <p>
                <span className="text-fd-muted-foreground">
                  dimah-s3 brings the Better Auth architecture to files.
                </span>{" "}
                You keep your bucket, and dimah-s3 defines the standard file
                backend on top of it.
              </p>
            </AuthorQuote>
          </RevealItem>
          <RevealItem className="mt-8 flex justify-center">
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
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <Hero />

      <Story />

      <Section labelledBy="files-heading">
        <SectionHeading
          id="files-heading"
          eyebrow="Components"
          title="A file browser for your bucket"
        />
        <Reveal distance={40} className="mx-auto mt-12 max-w-4xl sm:mt-14">
          <DemoS3Provider>
            {/* The docs demo caps its width; here it takes the column's. */}
            <div className="*:max-w-none">
              <ObjectListDemo />
            </div>
          </DemoS3Provider>
        </Reveal>
      </Section>

      <Section labelledBy="principles-heading">
        <SectionHeading
          id="principles-heading"
          eyebrow="Principles"
          title="Built on a few rules"
        />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-fd-border bg-fd-border sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
          {principles.map((principle, index) => (
            <li key={principle.title} className="bg-fd-background">
              {/* The card's content reveals, not the cell, whose
                  transparency would show the border color behind it: the
                  icon springs up, then the text rises. Cards in a row follow
                  one another. */}
              <RevealGroup delay={(index % 3) * 0.1} className="h-full">
                <Link
                  href={principle.href}
                  className="group flex h-full flex-col p-6 transition-colors hover:bg-fd-card sm:p-8"
                >
                  <RevealItem pop className="self-start">
                    <span className="flex size-9 items-center justify-center rounded-lg border border-fd-border bg-fd-card shadow-xs transition-[translate,border-color] duration-300 group-hover:border-fd-foreground/20 motion-safe:group-hover:-translate-y-0.5">
                      <principle.icon
                        aria-hidden
                        strokeWidth={1.75}
                        className="size-4.5 text-fd-foreground"
                      />
                    </span>
                  </RevealItem>
                  <RevealItem>
                    <h3 className="mt-5 inline-flex items-center gap-1.5 font-medium">
                      {principle.title}
                      <ArrowRight
                        aria-hidden
                        strokeWidth={1.75}
                        className="size-3.5 text-fd-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                      />
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-pretty text-fd-muted-foreground">
                      {principle.body}
                    </p>
                  </RevealItem>
                </Link>
              </RevealGroup>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="start-heading">
        <SectionHeading
          id="start-heading"
          eyebrow="Get started"
          title="Start a new project"
        />
        <RevealGroup className="mx-auto mt-10 flex max-w-md flex-col items-center gap-6">
          <RevealItem className="w-full">
            <InstallTabs className="w-full" />
          </RevealItem>
          <RevealItem>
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
          </RevealItem>
        </RevealGroup>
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
