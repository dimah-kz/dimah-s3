import { OgCard } from "@/components/og/og-card";
import { UploadPanel } from "@/components/og/upload-panel";
import { packageVersion, siteSlogan, siteTagline } from "@/lib/shared";

/**
 * The landing page's hero as a card: the tagline on two lines, from " for "
 * on in muted ink, the slogan under it, and a still of the live upload demo.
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
  const at = siteTagline.indexOf(" for ");

  return (
    <OgCard
      art={<UploadPanel />}
      badge={version ? `v${packageVersion}` : undefined}
      description={`${siteSlogan}, built on AWS SDK v3.`}
      eyebrow={eyebrow}
      path={path}
      title={at === -1 ? siteTagline : siteTagline.slice(0, at)}
      titleTail={at === -1 ? undefined : siteTagline.slice(at + 1)}
    />
  );
}
