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
// Softly fade the iframe's top edge into the dark bezel beneath so the top of
// the screen has breathing room without a hard color band on top of the embed.
const TOP_FADE = 32;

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
        {/* Screen. Background matches the bezel so the top mask-fade reveals
            a seamless dark edge instead of a mismatched color band. */}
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

  // Shift the iframe LEFT by half the scrollbar gutter (in rendered pixels)
  // so the embed's own center stays centered in the visible mask. Without
  // this, over-drawing the width would push the embed sideways.
  const leftShift = -(SCROLLBAR_GUTTER / 2) * scale;
  // Soft fade from the dark screen bg into the embed. Produces a uniform
  // top transition on every tile — no colored band, just the bezel bleeding
  // gently into whatever hero the embed is showing.
  const topFadeMask = `linear-gradient(to bottom, transparent 0, rgba(0,0,0,0.35) ${TOP_FADE / 2}px, black ${TOP_FADE}px, black 100%)`;

  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden">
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
            width: `${FRAME_WIDTH + SCROLLBAR_GUTTER}px`,
            height: `${FRAME_HEIGHT}px`,
            left: `${leftShift}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            maskImage: topFadeMask,
            WebkitMaskImage: topFadeMask
          }}
          // Iframe is fully interactive: scroll, hover, in-iframe clicks.
          // The wrapper <a> still catches clicks on the gradient background
          // outside the mockup, so the colored tile acts as the new-tab link.
          className="absolute top-0 block"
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
