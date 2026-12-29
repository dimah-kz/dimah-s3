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
import { LandingAnalytics } from "@/components/home/landing-analytics";
import { StorageProviders } from "@/components/home/storage-providers";
import { Logo } from "@/components/logo";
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
    body: "Your server checks permissions and picks the object key. Files go straight to your bucket.",
    href: "/docs/server/routes",
  },
  {
    icon: BadgeCheck,
    title: "Verified uploads",
    body: "Your server reads the size and type from S3 with HeadObject before confirming an upload.",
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
    title: "Optional plugins",
    body: "Add database records and share links, or build a plugin with your own endpoints and hooks.",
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
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        {children}
      </div>
    </section>
  );
}

function SectionLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      data-landing-cta={children}
      className="group inline-flex items-center gap-1.5 text-sm font-medium text-fd-primary underline-offset-4 hover:underline"
    >
      {children}
      <ArrowRight
        aria-hidden
        className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
      />
    </Link>
  );
}

const heading =
  "text-3xl font-semibold tracking-[-0.035em] text-balance sm:text-4xl";

function Story() {
  return (
    <Section labelledBy="story-heading">
      <div className="text-center">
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
        <div className="mt-8">
          <SectionLink href="/docs#why-i-built-dimah-s3">
            Read the story
          </SectionLink>
        </div>
      </div>
    </Section>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <LandingAnalytics />
      <Hero />
      <StorageProviders />

      <Section labelledBy="files-heading">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
          <div className="mx-auto max-w-md text-center lg:text-start">
            <h2 id="files-heading" className={heading}>
              A file browser for your bucket
            </h2>
            <p className="mt-4 mb-5 leading-7 text-pretty text-fd-muted-foreground">
              Open a folder, preview a file or create a share link. Try the
              React component here, then add it to your app.
            </p>
            <SectionLink href="/docs/ui/components/object-list">
              View component docs
            </SectionLink>
          </div>
          <DemoS3Provider>
            <div className="min-w-0 *:max-w-none">
              <ObjectListDemo />
            </div>
          </DemoS3Provider>
        </div>
      </Section>

      <Section labelledBy="principles-heading">
        <h2 id="principles-heading" className={heading}>
          How dimah-s3 handles your files
        </h2>
        <ul className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-fd-border bg-fd-border sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {principles.map(({ title, href, body, icon: Icon }) => (
            <li key={title} className="bg-fd-background">
              <Link
                href={href}
                data-landing-cta={title}
                className="group flex h-full flex-col p-5 transition-colors hover:bg-fd-card sm:p-7"
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    aria-hidden
                    strokeWidth={1.75}
                    className="size-5 shrink-0 text-fd-primary"
                  />
                  <h3 className="font-medium">{title}</h3>
                  <ArrowRight
                    aria-hidden
                    className="ms-auto size-4 shrink-0 text-fd-muted-foreground transition-transform group-hover:text-fd-foreground motion-safe:group-hover:translate-x-0.5"
                  />
                </div>
                <p className="mt-3 text-sm leading-6 text-pretty text-fd-muted-foreground">
                  {body}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Story />

      <Section labelledBy="start-heading">
        <div className="mx-auto grid max-w-4xl items-center gap-8 text-center md:grid-cols-2 md:gap-12 md:text-start">
          <div>
            <h2 id="start-heading" className={heading}>
              Start a new project
            </h2>
            <div className="mt-4">
              <SectionLink href="/docs/quickstart#add-to-an-existing-app">
                Or add it to an existing app
              </SectionLink>
            </div>
          </div>
          <InstallTabs className="mx-auto w-full max-w-md min-w-0" />
        </div>
      </Section>

      <footer className="border-t border-fd-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-fd-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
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
