import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@/test/render";
import { useInView } from "@/hooks/use-in-view";

type Report = (entries: { isIntersecting: boolean }[]) => void;

/** An `IntersectionObserver` that records its targets and reports on demand. */
function stubObserver() {
  const observed: Element[] = [];
  let report: Report = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: Report) {
        report = callback;
      }
      observe(target: Element) {
        observed.push(target);
      }
      disconnect() {}
    },
  );
  return {
    observed,
    intersect: () => act(() => report([{ isIntersecting: true }])),
  };
}

function Probe({ display }: { display?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  return (
    <span ref={ref} data-testid="root" style={{ display }}>
      <img alt="" data-testid="child" />
      {inView ? "seen" : "waiting"}
    </span>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useInView", () => {
  it("watches the element and reports once it intersects", () => {
    const observer = stubObserver();
    render(<Probe />);
    expect(observer.observed).toEqual([screen.getByTestId("root")]);
    expect(screen.getByTestId("root").textContent).toBe("waiting");

    observer.intersect();
    expect(screen.getByTestId("root").textContent).toBe("seen");
  });

  it("watches the children of a display: contents element, which has no box", () => {
    const observer = stubObserver();
    render(<Probe display="contents" />);
    expect(observer.observed).toEqual([screen.getByTestId("child")]);

    observer.intersect();
    expect(screen.getByTestId("root").textContent).toBe("seen");
  });
});
