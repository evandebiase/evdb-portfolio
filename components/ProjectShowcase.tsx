"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

// Render the iframe at iPhone 15 Pro width so modern responsive sites fit
// without horizontal scroll inside the mobile frame.
const FRAME_WIDTH = 390;
const FRAME_HEIGHT = 844;
// Over-draw the iframe horizontally so the embed's native scrollbar sits past
// the mask's edge. The iframe is then shifted LEFT by half this gutter so the
// embed's own center stays centered in the visible frame (no horizontal push).
// Must be at least 2× the widest scrollbar (~20px) to fully clip it on either
// side after the symmetric shift.
const SCROLLBAR_GUTTER = 44;
// Height of the Chrome-mobile-style top chrome (status bar + URL bar) that
// sits above every embed. Sized to roughly match iPhone 15 Pro proportions
// (status ~54pt + URL ~44pt out of 852pt screen ≈ 11.5%).
const TOP_CHROME_PX = 50;

type Props = {
  project: Project;
  eager?: boolean;
};

export function ProjectShowcase({ project, eager = false }: Props) {
  const accent = project.accent ?? "#B4513E";
  const accent2 = project.accent2 ?? accent;

  // Aurora: two bold radial blobs over a diagonal base in the accents.
  const tileBackground = `
    radial-gradient(circle at 20% 20%, ${accent}E6 0%, transparent 55%),
    radial-gradient(circle at 80% 80%, ${accent2}D9 0%, transparent 55%),
    radial-gradient(circle at 70% 25%, ${accent2}66 0%, transparent 60%),
    linear-gradient(140deg, ${accent} 0%, ${accent2} 100%)
  `;

  const href = project.externalUrl ?? project.liveUrl;

  const body = (
    <>
      <div
        className="relative flex items-center justify-center overflow-hidden rounded-2xl px-6 pb-10 pt-12 transition-transform duration-300 ease-out will-change-transform group-hover:-translate-y-1 md:pb-12 md:pt-14"
        style={{ background: tileBackground }}
      >
        <PhoneFrame>
          <LivePreview project={project} eager={eager} />
        </PhoneFrame>
      </div>

      <div className="mt-5 text-center">
        <h3 className="text-xl font-medium leading-none tracking-tight text-ink transition-colors duration-300 group-hover:text-[var(--accent)] md:text-2xl">
          {project.title}
        </h3>
        <p
          className="mx-auto mt-2 max-w-[28ch] text-sm leading-snug text-ink-soft"
          style={{ textWrap: "balance" }}
        >
          {project.tagline}
        </p>
      </div>
    </>
  );

  if (!href) {
    return (
      <section
        id={project.slug}
        className="group scroll-mt-28"
        style={{ ["--accent" as never]: accent }}
      >
        {body}
      </section>
    );
  }

  return (
    <a
      id={project.slug}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Open ${project.title} in a new tab`}
      className="group block scroll-mt-28"
      style={{ ["--accent" as never]: accent }}
    >
      {body}
    </a>
  );
}

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-[260px]">
      {/* Titanium-feel bezel — hardcoded dark so it stays a real phone in
          both light and dark mode (bg-ink flips white in dark). */}
      <div
        className="relative rounded-[2.75rem] p-[7px]"
        style={{
          background: "#0a0a10",
          boxShadow: "0 25px 40px -8px rgba(0,0,0,0.35)"
        }}
      >
        {/* Screen. Background matches the bezel so any uncovered area reads
            as part of the phone rather than as a mismatched color band. */}
        <div
          className="relative overflow-hidden rounded-[2.25rem]"
          style={{ aspectRatio: "390 / 844", background: "#0a0a10" }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function LivePreview({
  project,
  eager = false
}: {
  project: Project;
  eager?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / FRAME_WIDTH);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Browsers do not fire iframe.onerror when a target refuses framing via
  // X-Frame-Options or CSP frame-ancestors, so a timed watchdog is the only
  // way to swap in the styled fallback instead of the browser's broken-doc
  // UI.
  useEffect(() => {
    if (loaded || failed) return;
    const timer = window.setTimeout(() => setFailed(true), 6000);
    return () => window.clearTimeout(timer);
  }, [loaded, failed]);

  if (!project.liveUrl) {
    return (
      <div ref={wrapRef} className="relative h-full w-full">
        <PhoneTopCap domain="" />
        <PreviewPlaceholder label="Live URL coming soon" accent={project.accent} />
      </div>
    );
  }

  const domain = hostnameOf(project.liveUrl);
  // Shift the iframe LEFT by half the scrollbar gutter (in rendered pixels)
  // so the embed's own center stays centered in the visible mask. Without
  // this, over-drawing the width would push the embed sideways.
  const leftShift = -(SCROLLBAR_GUTTER / 2) * scale;
  // Shrink the iframe's native height so, once scaled, it exactly fills the
  // area beneath the top chrome. Avoids cropping content behind the chrome
  // and keeps the embed's own bottom aligned with the phone's bottom bezel.
  const nativeHeight =
    scale > 0 ? FRAME_HEIGHT - TOP_CHROME_PX / scale : FRAME_HEIGHT;

  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden">
      <PhoneTopCap domain={domain} />
      {!loaded && !failed && (
        <div
          className="absolute inset-x-0 bottom-0 grid place-items-center bg-cream-50"
          style={{ top: `${TOP_CHROME_PX}px` }}
        >
          <span className="font-mono text-[9px] uppercase tracking-widest text-ink-muted">
            Loading…
          </span>
        </div>
      )}
      {failed ? (
        <div
          className="absolute inset-x-0 bottom-0"
          style={{ top: `${TOP_CHROME_PX}px` }}
        >
          <PreviewPlaceholder label="Embed blocked" accent={project.accent} />
        </div>
      ) : scale > 0 ? (
        <iframe
          src={project.liveUrl}
          title={`${project.title} — live preview`}
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          referrerPolicy="strict-origin-when-cross-origin"
          loading={eager ? "eager" : "lazy"}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          style={{
            width: `${FRAME_WIDTH + SCROLLBAR_GUTTER}px`,
            height: `${nativeHeight}px`,
            left: `${leftShift}px`,
            top: `${TOP_CHROME_PX}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left"
          }}
          // Iframe is fully interactive: scroll, hover, in-iframe clicks.
          // The wrapper <a> still catches clicks on the gradient background
          // outside the mockup, so the colored tile acts as the new-tab link.
          className="absolute block"
        />
      ) : null}
    </div>
  );
}

function PhoneTopCap({ domain }: { domain: string }) {
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 top-0 z-20 flex flex-col bg-cream-50 text-ink"
      style={{ height: `${TOP_CHROME_PX}px` }}
    >
      {/* Status bar: time left, Dynamic Island pill center, radio cluster right */}
      <div className="relative flex flex-1 items-center justify-between px-[10px]">
        <span className="font-sans text-[9px] font-semibold leading-none tabular-nums">
          12:06
        </span>
        <span
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black"
          style={{ width: "44px", height: "12px" }}
        />
        <span className="flex items-center gap-[3px] text-ink">
          <SignalGlyph />
          <WifiGlyph />
          <BatteryGlyph />
        </span>
      </div>
      {/* URL bar — info icon + hostname, same color surface as status */}
      <div className="flex flex-1 items-center justify-center gap-[4px] pb-[3px]">
        <InfoGlyph />
        <span className="max-w-[80%] truncate font-sans text-[8.5px] font-medium leading-none text-ink">
          {domain}
        </span>
      </div>
    </div>
  );
}

function SignalGlyph() {
  return (
    <svg
      width="10"
      height="8"
      viewBox="0 0 16 11"
      fill="currentColor"
      aria-hidden
    >
      <rect x="0" y="7" width="2.5" height="4" rx="0.4" />
      <rect x="4" y="5" width="2.5" height="6" rx="0.4" />
      <rect x="8" y="3" width="2.5" height="8" rx="0.4" />
      <rect x="12" y="0" width="2.5" height="11" rx="0.4" opacity="0.35" />
    </svg>
  );
}

function WifiGlyph() {
  return (
    <svg
      width="9"
      height="8"
      viewBox="0 0 14 11"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M1 4.2 Q7 -0.5 13 4.2" />
      <path d="M3 6.6 Q7 3.5 11 6.6" />
      <circle cx="7" cy="9.3" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function BatteryGlyph() {
  return (
    <svg width="15" height="8" viewBox="0 0 24 11" fill="none" aria-hidden>
      <rect
        x="0.5"
        y="0.5"
        width="20"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="0.7"
        opacity="0.5"
      />
      <rect x="2" y="2" width="17" height="7" rx="1" fill="currentColor" />
      <rect
        x="21.2"
        y="3.5"
        width="1.6"
        height="4"
        rx="0.5"
        fill="currentColor"
        opacity="0.55"
      />
    </svg>
  );
}

function InfoGlyph() {
  return (
    <svg
      width="8"
      height="8"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden
      className="text-ink-muted"
    >
      <circle cx="8" cy="8" r="6.5" />
      <circle cx="8" cy="4.8" r="0.9" fill="currentColor" stroke="none" />
      <path d="M8 7.3 L8 11.3" strokeLinecap="round" />
    </svg>
  );
}

function PreviewPlaceholder({
  label,
  accent
}: {
  label: string;
  accent?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-cream-50"
      )}
      style={{
        backgroundImage: `radial-gradient(circle at 50% 40%, ${accent ?? "#B4513E"}22 0%, transparent 60%)`
      }}
    >
      <div className="flex flex-col items-center gap-2">
        <span
          aria-hidden
          className="h-2 w-2 animate-pulse rounded-full"
          style={{ background: accent ?? "#B4513E" }}
        />
        <span className="font-mono text-[9px] uppercase tracking-widest text-ink-muted">
          {label}
        </span>
      </div>
    </div>
  );
}
