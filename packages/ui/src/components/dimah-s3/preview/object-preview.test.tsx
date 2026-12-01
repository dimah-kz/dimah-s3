import { afterEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import {
  s3Error,
  type DownloadPresignResponse,
  type S3Api,
} from "@dimah-s3/core";
import type { UseFetchDownloadReturn } from "@dimah-s3/react";
import { fireEvent, render, screen, waitFor } from "@/test/render";
import { ObjectPreview } from "@/components/dimah-s3/preview/object-preview";

const unused = () => Promise.reject(new Error("not used in this test"));

type Signed = Pick<DownloadPresignResponse, "disposition" | "contentType">;

/**
 * An `S3Api` that presigns `https://s3.test/<key>?v=<call>` for 10 minutes,
 * with the disposition and type `sign` gives.
 */
function fakeApi(sign: () => Signed = () => ({ disposition: "inline" })) {
  let calls = 0;
  return {
    catalog: unused,
    upload: unused,
    confirm: unused,
    download: vi.fn<S3Api["download"]>(async (payload) => ({
      key: payload.key,
      bucket: "bucket",
      url: `https://s3.test/${payload.key}?v=${++calls}`,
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

/** The one `<video>` in `container`. */
function videoIn(container: HTMLElement): HTMLVideoElement {
  const video = container.querySelector("video");
  if (!video) throw new Error("No video");
  return video;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ObjectPreview", () => {
  it("shows an image at its inline URL", async () => {
    const api = fakeApi(() => ({
      disposition: "inline",
      contentType: "image/png",
    }));
    render(<ObjectPreview api={api} route="files" objectKey="cats/tom" />);

    const image = await screen.findByRole("img", { name: "tom" });
    expect(image.getAttribute("src")).toBe("https://s3.test/cats/tom?v=1");
    expect(api.download).toHaveBeenCalledWith({
      route: "files",
      key: "cats/tom",
      name: undefined,
      disposition: "inline",
    });
  });

  it("shows the file panel with Download for an attachment", async () => {
    const user = userEvent.setup();
    const api = fakeApi(() => ({
      disposition: "attachment",
      contentType: "image/svg+xml",
    }));
    const download = fakeDownload();
    render(
      <ObjectPreview
        api={api}
        route="files"
        objectKey="logo.svg"
        fileSize={2048}
        download={download}
      />,
    );

    expect(
      await screen.findByText("2.0 KB · No preview available"),
    ).toBeDefined();
    expect(screen.queryByRole("img")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Download" }));
    expect(download.download).toHaveBeenCalledWith("logo.svg", {
      fileName: "logo.svg",
      fileSize: 2048,
    });
  });

  it("signs nothing for a type it does not preview", async () => {
    const api = fakeApi();
    render(
      <ObjectPreview
        api={api}
        route="files"
        objectKey="backup"
        contentType="application/zip"
        fileName="backup.zip"
      />,
    );

    expect(await screen.findByText("No preview available")).toBeDefined();
    expect(api.download).not.toHaveBeenCalled();
  });

  it("previews only the kinds you pass", async () => {
    const api = fakeApi();
    render(
      <ObjectPreview
        api={api}
        route="files"
        objectKey="clip.mp4"
        kinds={["image"]}
      />,
    );

    expect(await screen.findByText("No preview available")).toBeDefined();
    expect(api.download).not.toHaveBeenCalled();
  });

  it("plays a video and signs again once its URL fails", async () => {
    const api = fakeApi(() => ({
      disposition: "inline",
      contentType: "video/mp4",
    }));
    const { container } = render(
      <ObjectPreview api={api} route="files" objectKey="clip" />,
    );

    await waitFor(() => {
      expect(container.querySelector("video")).not.toBeNull();
    });
    const video = videoIn(container);
    expect(video.getAttribute("src")).toBe("https://s3.test/clip?v=1");
    expect(video.getAttribute("preload")).toBe("metadata");
    expect(video.getAttribute("aria-label")).toBe("clip");

    fireEvent.error(video);
    await waitFor(() => {
      expect(videoIn(container).getAttribute("src")).toBe(
        "https://s3.test/clip?v=2",
      );
    });

    // The fresh URL fails too: the file panel takes its place.
    fireEvent.error(videoIn(container));
    expect(
      await screen.findByText("This file cannot be shown here."),
    ).toBeDefined();
    expect(api.download).toHaveBeenCalledTimes(2);
  });

  it("shows a PDF in the browser's viewer", async () => {
    const api = fakeApi(() => ({
      disposition: "inline",
      contentType: "application/pdf",
    }));
    render(
      <ObjectPreview
        api={api}
        route="files"
        objectKey="k/1"
        fileName="Plan.pdf"
      />,
    );

    const frame = await screen.findByTitle("Plan.pdf");
    expect(frame.tagName).toBe("IFRAME");
    expect(frame.getAttribute("src")).toBe("https://s3.test/k/1?v=1");
  });

  it("offers a new tab for a PDF where the browser has no viewer", async () => {
    vi.stubGlobal("navigator", { ...navigator, pdfViewerEnabled: false });
    const api = fakeApi(() => ({
      disposition: "inline",
      contentType: "application/pdf",
    }));
    render(<ObjectPreview api={api} route="files" objectKey="plan.pdf" />);

    const link = await screen.findByRole("link", { name: "Open in new tab" });
    expect(link.getAttribute("href")).toBe("https://s3.test/plan.pdf?v=1");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(
      screen.getByText("This browser cannot show PDF files here."),
    ).toBeDefined();
  });

  it("shows the start of a text file", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("hello\nworld and more", { status: 206 })),
    );
    const api = fakeApi(() => ({
      disposition: "inline",
      contentType: "text/plain",
    }));
    render(
      <ObjectPreview
        api={api}
        route="files"
        objectKey="notes.txt"
        maxTextBytes={11}
      />,
    );

    const text = await screen.findByLabelText("notes.txt");
    expect(text.tagName).toBe("PRE");
    expect(text.textContent).toBe("hello\nworld");
    expect(text.getAttribute("dir")).toBe("auto");
    expect(screen.getByText("Showing the start of the file.")).toBeDefined();
  });

  it("reports a failed presign and tries again", async () => {
    const user = userEvent.setup();
    const api = fakeApi(() => ({
      disposition: "inline",
      contentType: "image/png",
    }));
    api.download.mockRejectedValueOnce(s3Error("FORBIDDEN"));
    render(<ObjectPreview api={api} route="files" objectKey="a.png" />);

    await user.click(await screen.findByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("img", { name: "a.png" })).toBeDefined();
    expect(api.download).toHaveBeenCalledTimes(2);
  });

  it("renders your view, and the built-in one where you return undefined", async () => {
    const api = fakeApi(() => ({
      disposition: "inline",
      contentType: "application/pdf",
    }));
    const { rerender } = render(
      <ObjectPreview
        api={api}
        route="files"
        objectKey="plan.pdf"
        render={(preview) =>
          preview.kind === "pdf" ? <p>Custom {preview.url}</p> : undefined
        }
      />,
    );

    expect(
      await screen.findByText("Custom https://s3.test/plan.pdf?v=1"),
    ).toBeDefined();

    rerender(
      <ObjectPreview
        api={api}
        route="files"
        objectKey="plan.pdf"
        render={() => undefined}
      />,
    );
    expect(await screen.findByTitle("plan.pdf")).toBeDefined();
  });

  it("marks its status and kind on the root", async () => {
    const api = fakeApi(() => ({
      disposition: "inline",
      contentType: "image/png",
    }));
    const { container } = render(
      <ObjectPreview api={api} route="files" objectKey="a.png" />,
    );
    const root = container.querySelector("[data-slot=object-preview]");
    expect(root?.getAttribute("data-status")).toBe("loading");
    expect(root?.getAttribute("aria-busy")).toBe("true");

    await screen.findByRole("img");
    expect(root?.getAttribute("data-status")).toBe("ready");
    expect(root?.getAttribute("data-kind")).toBe("image");
  });
});
