"use client";

import { useCallback } from "react";

export function ThemeToggle() {
  const toggle = useCallback(() => {
    const html = document.documentElement;
    const explicit = html.getAttribute("data-theme");
    const currentlyLight =
      explicit === "light" ||
      (explicit === null &&
        window.matchMedia("(prefers-color-scheme: light)").matches);
    const next = currentlyLight ? "dark" : "light";
    html.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle day or night mode"
      className="shrink-0 rounded-full p-2 text-ink-muted transition-colors hover:text-ink"
    >
      <svg
        data-theme-icon="dark"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-[18px] w-[18px] md:h-5 md:w-5"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
      <svg
        data-theme-icon="light"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-[18px] w-[18px] md:h-5 md:w-5"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>
  );
}
