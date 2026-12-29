"use client";

import { track } from "@vercel/analytics";
import { useEffect } from "react";
import { githubRepoUrl, npmPackageUrls, xProfileUrl } from "@/lib/shared";

// Keep shared navigation separate from the hero's links to the same pages.
const navigation = new Map([
  ["/docs", "Docs"],
  ["/blog", "Blog"],
  [githubRepoUrl(), "GitHub"],
  [npmPackageUrls[0], "npm"],
  [xProfileUrl, "X"],
]);

function buttonName(target: EventTarget | null) {
  if (!(target instanceof Element)) return;
  const control = target.closest("a, button, [role=button]");
  if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;

  // A code panel marks its built-in copy button. Selecting code isn't a click.
  const label =
    control.closest<HTMLElement>("[data-landing-cta]")?.dataset.landingCta;
  if (label) return label;

  const area = control.closest("header, footer");
  if (!area || !(control instanceof HTMLAnchorElement)) return;
  const name = navigation.get(control.getAttribute("href") ?? "");
  if (name) return `${area.localName} / ${name}`;
}

/** One set per landing page view, including a return from a cached route. */
export function LandingAnalytics() {
  useEffect(() => {
    const clicked = new Set<string>();

    function record(target: EventTarget | null) {
      const button = buttonName(target);
      if (!button) return;
      track("Landing Click", {
        button,
        firstClick: clicked.size === 0,
        firstForButton: !clicked.has(button),
      });
      clicked.add(button);
    }

    function onClick(event: MouseEvent) {
      if (
        event.button === 0 ||
        (event.button === 1 &&
          event.target instanceof Element &&
          event.target.closest("a"))
      ) {
        record(event.target);
      }
    }

    // The dropzone handles keyboard activation without a native button click.
    function onKeyDown(event: KeyboardEvent) {
      if (
        !event.repeat &&
        (event.key === "Enter" || event.key === " ") &&
        event.target instanceof Element &&
        event.target.matches('div[role="button"][data-landing-cta]')
      ) {
        record(event.target);
      }
    }

    // Capture before navigation, including clicks inside the code dialog portal.
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  return null;
}
