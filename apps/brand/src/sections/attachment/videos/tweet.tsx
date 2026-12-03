"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import type { EFTimegroupElement } from "@editframe/elements";
import { FileAttachment } from "@dimah-s3/ui";
import { Timegroup, TimelineRoot } from "@editframe/react";
import { TWEET_LANDSCAPE_VIDEO, itemVideoId } from "@/catalog";
import { BlurReveal } from "@/lib/framecn/blur-reveal";
import { SpringPopIn } from "@/lib/framecn/spring-pop-in";
import { StaggeredFadeUp } from "@/lib/framecn/staggered-fade-up";
import { BRAND_FRAME_STYLE } from "@/lib/frame";
import { BrandMark } from "@/lib/mark";
import { AttachmentTweetStage } from "@/sections/attachment/tweet-stage";

const PREVIEW = "/dimah-avatar.png";
const FPS = 30;
const DURATION_S = 7;
const UPLOAD_START_S = 0.7;
/** Progress hits 100% here; stay uploading so the ring can finish before done. */
const UPLOAD_FULL_S = 5.5;
const UPLOAD_DONE_S = 5.95;

export const ATTACHMENT_TWEET_VIDEO_ID = itemVideoId({
  section: "attachment",
  kind: "videos",
  slug: "tweet",
});

export function AttachmentTweetVideo() {
  return (
    <TimelineRoot
      id={ATTACHMENT_TWEET_VIDEO_ID}
      component={AttachmentTweetTimeline}
    />
  );
}

function useCompositionTime(timelineRef: RefObject<EFTimegroupElement | null>) {
  const [time, setTime] = useState(0);

  useLayoutEffect(() => {
    const node = timelineRef.current;
    if (!node) return;

    const apply = (next: number) => {
      setTime((prev) => (Object.is(prev, next) ? prev : next));
    };
    apply(node.currentTime);
    return node.addFrameTask((info) => {
      // The frame is captured when the task returns, so it must hold this
      // frame's time already.
      // eslint-disable-next-line @eslint-react/dom-no-flush-sync
      flushSync(() => apply(info.ownCurrentTime));
    });
  }, [timelineRef]);

  return time;
}

function AttachmentTweetTimeline({ id }: { id: string }) {
  const timelineRef = useRef<EFTimegroupElement>(null);
  const time = useCompositionTime(timelineRef);

  return (
    <Timegroup
      ref={timelineRef}
      id={id}
      data-brand-frame=""
      mode="fixed"
      duration={`${String(DURATION_S)}s`}
      fps={FPS}
      loop
      className="overflow-hidden"
      style={{
        width: TWEET_LANDSCAPE_VIDEO.width,
        height: TWEET_LANDSCAPE_VIDEO.height,
        display: "flex",
        ...BRAND_FRAME_STYLE,
      }}
    >
      <PlaybackBoot />
      <div className="flex size-full flex-col items-center justify-center gap-8">
        <AttachmentTweetStage
          heading={
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center gap-3">
                <BrandMark className="size-9 [&_svg]:size-5" />
                <StaggeredFadeUp
                  text="dimah-s3"
                  delayInFrames={4}
                  fps={FPS}
                  fontSize={26}
                  fontWeight={600}
                  color="#09090b"
                  className="tracking-tight"
                />
              </div>
              <BlurReveal
                text="Full-stack S3 toolkit for the React ecosystem."
                delayInFrames={10}
                fps={FPS}
                durationInFrames={32}
                fontSize={16}
                fontWeight={400}
                color="#71717a"
                blur={8}
              />
            </div>
          }
        >
          <SpringPopIn delayInFrames={20} fps={FPS} durationInFrames={44}>
            <FileCard
              time={time}
              fileName="quarterly-report.pdf"
              contentType="application/pdf"
              fileSize={2_400_000}
            />
          </SpringPopIn>
          <SpringPopIn delayInFrames={26} fps={FPS} durationInFrames={50}>
            <FileCard
              time={time}
              fileName="avatar.png"
              contentType="image/png"
              fileSize={180_000}
              previewUrl={PREVIEW}
            />
          </SpringPopIn>
          <SpringPopIn delayInFrames={32} fps={FPS} durationInFrames={56}>
            <FileCard
              time={time}
              fileName="budget.xlsx"
              contentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              fileSize={84_000}
            />
          </SpringPopIn>
        </AttachmentTweetStage>
      </div>
    </Timegroup>
  );
}

function easeOutQuad(t: number) {
  return 1 - (1 - t) ** 2;
}

function uploadAt(time: number) {
  if (time >= UPLOAD_DONE_S) {
    return { state: "done" as const, percent: 100 };
  }
  if (time < UPLOAD_START_S) {
    return { state: "idle" as const, percent: 0 };
  }
  const span = UPLOAD_FULL_S - UPLOAD_START_S;
  const linear = Math.min(1, (time - UPLOAD_START_S) / span);
  return {
    state: "uploading" as const,
    percent: easeOutQuad(linear) * 100,
  };
}

function FileCard({
  time,
  fileName,
  contentType,
  fileSize,
  previewUrl,
}: {
  time: number;
  fileName: string;
  contentType: string;
  fileSize: number;
  previewUrl?: string;
}) {
  const { state, percent } = uploadAt(time);

  return (
    <div
      data-upload-card=""
      data-upload-start={UPLOAD_START_S}
      data-upload-full={UPLOAD_FULL_S}
      data-upload-done={UPLOAD_DONE_S}
      className="contents"
    >
      <FileAttachment
        state={state}
        fileName={fileName}
        contentType={contentType}
        fileSize={fileSize}
        previewUrl={previewUrl}
        percent={percent}
        onDismiss={() => undefined}
        className="w-30 [&_circle]:transition-none"
      />
    </div>
  );
}

function isPlaybackTimeline(
  node: Element | null,
): node is HTMLElement & { play: () => void } {
  if (!(node instanceof HTMLElement) || !("play" in node)) return false;
  return typeof node.play === "function";
}

function PlaybackBoot() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = hostRef.current;
    if (!node || node.closest("[data-render-clone]")) return;
    const timeline = node.closest("ef-timegroup");
    if (!isPlaybackTimeline(timeline)) return;
    timeline.play();
  }, []);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none absolute size-0 overflow-hidden"
      aria-hidden
    />
  );
}
