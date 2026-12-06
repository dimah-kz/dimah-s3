import { OgCard } from "@/components/og/og-card";
import { UploadPanel } from "@/components/og/upload-panel";
import { packageVersion, siteSlogan, siteTagline } from "@/lib/shared";

/**
 * The landing page's hero as a card: the slogan on two lines, from " for "
 * on in muted ink, the tagline under it, and a still of the live upload demo.
 * The site's image, and the docs index's with an eyebrow.
 */
export function HeroCard({
  eyebrow,
  path,
  version = true,
}: {
  eyebrow?: string;
  path?: string;
  /** The version badge. Off on an image uploaded once, where it would go stale. */
  version?: boolean;
}) {
  const at = siteSlogan.indexOf(" for ");

  return (
    <OgCard
      art={<UploadPanel />}
      badge={version ? `v${packageVersion}` : undefined}
      description={`${siteTagline}, built on AWS SDK v3.`}
      eyebrow={eyebrow}
      path={path}
      title={at === -1 ? siteSlogan : siteSlogan.slice(0, at)}
      titleTail={at === -1 ? undefined : siteSlogan.slice(at + 1)}
    />
  );
}
