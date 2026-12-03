import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import type { DownloadPresignResponse, S3Api } from "@dimah-s3/core";
import type { UseFetchDownloadReturn } from "@dimah-s3/react";
import { act, render, screen, waitFor, within } from "@/test/render";
import {
  ObjectPreviewDialog,
  type ObjectPreviewDialogProps,
} from "@/components/dimah-s3/preview/object-preview-dialog";

const unused = () => Promise.reject(new Error("not used in this test"));

/** An `S3Api` that presigns `https://s3.test/<key>` with what `sign` gives. */
function fakeApi(
  sign: () => Pick<DownloadPresignResponse, "disposition" | "contentType">,
) {
  return {
    catalog: unused,
    upload: unused,
    confirm: unused,
    download: vi.fn<S3Api["download"]>(async (payload) => ({
      key: payload.key,
      bucket: "bucket",
      url: `https://s3.test/${payload.key}`,
      mode: "presign",
      expiresIn: 600,
      ...sign(),
    })),
    delete: unused,
    deleteMany: unused,
    multipart: {
      init: unused,
      signPart: unused,
      listParts: unused,
      complete: unused,
      abort: unused,
    },
  } satisfies S3Api;
}

const imageApi = () =>
  fakeApi(() => ({ disposition: "inline", contentType: "image/png" }));

function fakeDownload(): UseFetchDownloadReturn {
  return {
    kind: "fetch",
    instanceId: "download",
    operations: [],
    get: () => undefined,
    pendingKeys: [],
    isPending: false,
    download: vi.fn(
      async (key: string) => ({ status: "aborted", key }) as const,
    ),
    cancel: vi.fn(),
    reset: vi.fn(),
  };
}

function renderDialog(props: Partial<ObjectPreviewDialogProps> = {}) {
  const onOpenChange = vi.fn();
  const view = render(
    <ObjectPreviewDialog
      api={imageApi()}
      route="files"
      file={{ objectKey: "cats/tom.png", fileSize: 2048 }}
      onOpenChange={onOpenChange}
      {...props}
    />,
  );
  return { ...view, onOpenChange };
}

describe("ObjectPreviewDialog", () => {
  it("shows the file's name, size and preview", async () => {
    renderDialog();

    const dialog = await screen.findByRole("dialog", { name: "tom.png" });
    expect(within(dialog).getByText("2.0 KB")).toBeDefined();
    const image = await within(dialog).findByRole("img", { name: "tom.png" });
    expect(image.getAttribute("src")).toBe("https://s3.test/cats/tom.png");
  });

  it("signs nothing while closed", () => {
    const api = imageApi();
    renderDialog({ api, file: null });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(api.download).not.toHaveBeenCalled();
  });

  it("opens an inline URL in a new tab", async () => {
    renderDialog();

    const link = await screen.findByRole("link", { name: "Open in new tab" });
    expect(link.getAttribute("href")).toBe("https://s3.test/cats/tom.png");
    expect(link.getAttribute("target")).toBe("_blank");
  });

  it("offers no new tab for an attachment", async () => {
    renderDialog({
      api: fakeApi(() => ({
        disposition: "attachment",
        contentType: "image/svg+xml",
      })),
      file: { objectKey: "logo.svg" },
    });

    expect(await screen.findByText("No preview available")).toBeDefined();
    expect(screen.queryByRole("link", { name: "Open in new tab" })).toBeNull();
  });

  it("downloads with the hook you pass", async () => {
    const user = userEvent.setup();
    const download = fakeDownload();
    renderDialog({ download });

    await user.click(
      await screen.findByRole("button", { name: "Download tom.png" }),
    );
    expect(download.download).toHaveBeenCalledWith("cats/tom.png", {
      fileName: "tom.png",
      fileSize: 2048,
    });
  });

  it("shows a title and saves the file name", async () => {
    const user = userEvent.setup();
    const download = fakeDownload();
    const { baseElement } = renderDialog({
      api: fakeApi(() => ({
        disposition: "attachment",
        contentType: "application/pdf",
      })),
      file: {
        objectKey: "plans/7f3a.pdf",
        title: "Site plan",
        fileName: "site-plan.pdf",
        fileSize: 2048,
      },
      download,
    });

    const dialog = await screen.findByRole("dialog", { name: "Site plan" });
    // The panel shows the title, and its glyph reads the file name.
    const panel = await waitFor(() => {
      const element = baseElement.querySelector<HTMLElement>(
        "[data-slot=object-preview-panel]",
      );
      if (!element) throw new Error("No panel yet");
      return element;
    });
    expect(within(panel).getByText("Site plan")).toBeDefined();
    expect(panel.textContent).toContain("pdf");

    await user.click(
      within(dialog).getByRole("button", { name: "Download Site plan" }),
    );
    await user.click(within(panel).getByRole("button", { name: "Download" }));
    expect(download.download).toHaveBeenCalledTimes(2);
    for (const call of vi.mocked(download.download).mock.calls) {
      expect(call).toEqual([
        "plans/7f3a.pdf",
        { fileName: "site-plan.pdf", fileSize: 2048 },
      ]);
    }
  });

  it("asks to close from its Close button", async () => {
    const user = userEvent.setup();
    const { onOpenChange } = renderDialog();

    await user.click(await screen.findByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it("has no Previous or Next without a set of files", async () => {
    renderDialog();

    await screen.findByRole("dialog");
    expect(screen.queryByRole("button", { name: "Next file" })).toBeNull();
  });

  it("moves through files with Previous, Next and the arrow keys", async () => {
    const user = userEvent.setup();
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    renderDialog({
      onPrevious,
      onNext,
      position: { index: 1, count: 3 },
    });

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("2.0 KB · 2 of 3")).toBeDefined();
    await user.click(within(dialog).getByRole("button", { name: "Next file" }));
    await user.click(
      within(dialog).getByRole("button", { name: "Previous file" }),
    );
    await user.keyboard("{ArrowRight}");
    await user.keyboard("{ArrowLeft}");

    expect(onNext).toHaveBeenCalledTimes(2);
    expect(onPrevious).toHaveBeenCalledTimes(2);
  });

  it("disables the direction that has no file", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    renderDialog({ onNext, position: { index: 0, count: 2 } });

    const previous = await screen.findByRole("button", {
      name: "Previous file",
    });
    expect(previous.getAttribute("aria-disabled")).toBe("true");
    act(() => previous.focus());
    await user.keyboard("{ArrowLeft}");
    expect(onNext).not.toHaveBeenCalled();
    await user.keyboard("{ArrowRight}");
    expect(onNext).toHaveBeenCalledOnce();
  });

  it("flips the arrow keys right to left", async () => {
    const user = userEvent.setup();
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    render(
      <div dir="rtl" style={{ direction: "rtl" }}>
        <ObjectPreviewDialog
          api={imageApi()}
          route="files"
          file={{ objectKey: "a.png" }}
          onOpenChange={() => {}}
          onPrevious={onPrevious}
          onNext={onNext}
        />
      </div>,
    );
    // The dialog portals out of the `div`, so it takes the direction here.
    const dialog = await screen.findByRole("dialog");
    dialog.style.direction = "rtl";
    act(() => within(dialog).getByRole("button", { name: "Close" }).focus());

    await user.keyboard("{ArrowLeft}");
    expect(onNext).toHaveBeenCalledOnce();
    expect(onPrevious).not.toHaveBeenCalled();
  });

  it("leaves the arrow keys to a video", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    const { baseElement } = renderDialog({
      api: fakeApi(() => ({ disposition: "inline", contentType: "video/mp4" })),
      file: { objectKey: "clip.mp4" },
      onNext,
    });

    const video = await waitFor(() => {
      const element = baseElement.querySelector("video");
      if (!element) throw new Error("No video yet");
      return element;
    });
    video.tabIndex = 0;
    act(() => video.focus());
    await user.keyboard("{ArrowRight}");
    expect(onNext).not.toHaveBeenCalled();
  });
});
