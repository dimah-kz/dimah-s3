"use client";

import { useState } from "react";
import type { ShareTargetInput } from "@dimah-s3/share/client";
import { useShareLinks } from "@dimah-s3/share/react";
import { ShareLinkDialog } from "@dimah-s3/ui/share";
import { Share2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createDemoShareLinks } from "@/lib/demo/share-links";

const DAY = 86_400_000;
const NAME = "Quarterly-report.pdf";
const TARGET: ShareTargetInput = {
  type: "object",
  key: "uploads/report/Quarterly-report.pdf",
};

/**
 * In an app this is `api.share`. Here the links live in memory, and the
 * file starts with one link already made for a client.
 */
function demoShare() {
  return createDemoShareLinks({
    initialLinks: () => [
      {
        label: "For the client",
        passwordProtected: true,
        maxDownloads: 5,
        downloadCount: 2,
        viewCount: 4,
        lastAccessedAt: new Date(Date.now() - DAY).toISOString(),
      },
    ],
  });
}

export function ShareLinkDialogDemo() {
  const [share] = useState(demoShare);
  const [open, setOpen] = useState(false);
  // The target only while open, so the links load each time it opens.
  const links = useShareLinks(share, open ? TARGET : null);
  return (
    <div className="flex justify-center">
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Share2Icon data-icon="inline-start" />
        Share {NAME}
      </Button>
      <ShareLinkDialog
        links={links}
        name={NAME}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
}
