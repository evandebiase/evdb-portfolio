"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Mode = "light" | "system" | "dark";

function readStoredMode(): Mode {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") return stored;
  } catch {}
  return "system";
}

function applyMode(next: Mode) {
  const html = document.documentElement;
  if (next === "system") {
    html.removeAttribute("data-theme");
    try {
      localStorage.removeItem("theme");
    } catch {}
    return;
  }
  html.setAttribute("data-theme", next);
  try {
    localStorage.setItem("theme", next);
  } catch {}
}

export function ThemeToggle() {
  // On the server we can't know the stored choice, so render with a neutral
  // default and swap to the real value once mounted. suppressHydrationWarning
  // on the wrapper silences the expected className mismatch.
  const [mode, setMode] = useState<Mode>("system");

  useEffect(() => {
    setMode(readStoredMode());
  }, []);

  const pick = useCallback((next: Mode) => {
    setMode(next);
    applyMode(next);
  }, []);

  return (
    <div
      role="group"
      aria-label="Theme"
      suppressHydrationWarning
      className="flex items-center gap-0 rounded-full border border-ink/10 p-[2px] text-ink-muted"
    >
      <ModeButton
        active={mode === "light"}
        label="Day mode"
        onClick={() => pick("light")}
      >
        <SunIcon />
      </ModeButton>
      <ModeButton
        active={mode === "system"}
        label="Match system"
        onClick={() => pick("system")}
      >
        <SystemIcon />
      </ModeButton>
      <ModeButton
        active={mode === "dark"}
        label="Night mode"
        onClick={() => pick("dark")}
      >
        <MoonIcon />
      </ModeButton>
    </div>
  );
}

function ModeButton({
  active,
  label,
  onClick,
  children
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors md:h-8 md:w-8",
        active ? "bg-ink/10 text-ink" : "hover:text-ink"
      )}
    >
      {children}
    </button>
  );
}

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[14px] w-[14px] md:h-[15px] md:w-[15px]"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function SystemIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[14px] w-[14px] md:h-[15px] md:w-[15px]"
    >
      <rect x="2.5" y="4" width="19" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[14px] w-[14px] md:h-[15px] md:w-[15px]"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}
