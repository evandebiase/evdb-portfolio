"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

// Render the iframe at iPhone 15 Pro width so modern responsive sites fit
// without horizontal scroll inside the mobile frame.
const FRAME_WIDTH = 390;
const FRAME_HEIGHT = 844;
// Over-draw the iframe by one scrollbar width so the embed's own vertical
// scrollbar sits past the mask's right edge and gets clipped away.
const SCROLLBAR_GUTTER = 20;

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
        {/* Screen */}
        <div
          className="relative overflow-hidden rounded-[2.25rem] bg-white"
          style={{ aspectRatio: "390 / 844" }}
        >
          {children}
          <StatusBar />
          {/* Dynamic Island — always black regardless of theme */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[8px] z-30 h-[18px] w-[72px] -translate-x-1/2 rounded-full"
            style={{ background: "#0a0a10" }}
          />
        </div>
      </div>
    </div>
  );
}

function StatusBar() {
  // No background band — the chrome floats directly on the embed. White
  // ink with mix-blend-mode: difference makes 9:41 / wifi / battery
  // auto-invert against whatever's behind them, so a dark hero shows
  // white chrome and a light hero shows dark chrome. Uniform treatment
  // across every tile regardless of each embed's hero color.
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-[44px] items-start justify-between px-[22px] pt-[14px] text-[10px] font-semibold tracking-tight text-white"
      style={{ mixBlendMode: "difference" }}
    >
      <span className="leading-none">9:41</span>
      <div className="flex items-center gap-[4px]">
        {/* Signal bars */}
        <svg width="14" height="9" viewBox="0 0 14 9" fill="currentColor" aria-hidden>
          <rect x="0" y="6" width="2.2" height="3" rx="0.5" />
          <rect x="3.3" y="4" width="2.2" height="5" rx="0.5" />
          <rect x="6.6" y="2" width="2.2" height="7" rx="0.5" />
          <rect x="9.9" y="0" width="2.2" height="9" rx="0.5" />
        </svg>
        {/* Wi-Fi */}
        <svg width="12" height="9" viewBox="0 0 14 10" fill="none" aria-hidden>
          <path
            d="M7 8.5a0.9 0.9 0 100-1.8 0.9 0.9 0 000 1.8z"
            fill="currentColor"
          />
          <path
            d="M3.5 5.6c1-0.9 2.2-1.4 3.5-1.4s2.5 0.5 3.5 1.4"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M1 3.1C2.7 1.6 4.7 0.8 7 0.8s4.3 0.8 6 2.3"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
        {/* Battery */}
        <svg width="24" height="11" viewBox="0 0 24 11" fill="none" aria-hidden>
          <rect
            x="0.5"
            y="0.5"
            width="20"
            height="10"
            rx="2.2"
            stroke="currentColor"
            strokeOpacity="0.4"
          />
          <rect x="2" y="2" width="17" height="7" rx="1.2" fill="currentColor" />
          <rect
            x="21.5"
            y="3.5"
            width="1.6"
            height="4"
            rx="0.5"
            fill="currentColor"
            fillOpacity="0.4"
          />
        </svg>
      </div>
    </div>
  );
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
        <PreviewPlaceholder label="Live URL coming soon" accent={project.accent} />
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden bg-white">
      {!loaded && !failed && (
        <div className="absolute inset-0 grid place-items-center bg-cream-50">
          <span className="font-mono text-[9px] uppercase tracking-widest text-ink-muted">
            Loading…
          </span>
        </div>
      )}
      {failed ? (
        <PreviewPlaceholder label="Embed blocked" accent={project.accent} />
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
            // Width over-draws so the embed's native scrollbar renders past
            // the mask's right edge and gets clipped by the parent's
            // overflow:hidden; height reaches the top so each embed's hero
            // fills behind the status-bar icons.
            width: `${FRAME_WIDTH + SCROLLBAR_GUTTER}px`,
            height: `${FRAME_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left"
          }}
          // Iframe is fully interactive: scroll, hover, in-iframe clicks.
          // The wrapper <a> still catches clicks on the gradient background
          // outside the mockup, so the colored tile acts as the new-tab link.
          className="absolute left-0 top-0 block"
        />
      ) : null}
    </div>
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
