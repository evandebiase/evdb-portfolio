"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

// Iframe natural dimensions. 395 (not 375) gives us a 20px gutter on the
// right that overflow-hidden clips, hiding the embedded page's scrollbar
// while still triggering mobile layouts.
const FRAME_WIDTH = 395;
const FRAME_HEIGHT = 812;

type Props = {
  project: Project;
};

export function ProjectShowcase({ project }: Props) {
  const accent = project.accent ?? "#B4513E";
  return (
    <section
      id={project.slug}
      className="group scroll-mt-28"
      style={{ ["--accent" as never]: accent }}
    >
      <div
        className="relative flex items-center justify-center overflow-hidden rounded-2xl px-6 pb-10 pt-12 md:pb-12 md:pt-14"
        style={{
          background: `linear-gradient(145deg, ${accent}38 0%, ${accent}14 100%)`
        }}
      >
        <PhoneFrame>
          <LivePreview project={project} />
        </PhoneFrame>
      </div>

      <div className="mt-4 flex items-baseline gap-3">
        <span className="font-mono text-eyebrow uppercase text-ink-muted">
          N° {project.index}
        </span>
        <span
          aria-hidden
          className="h-1 w-1 self-center rounded-full"
          style={{ background: accent }}
        />
        <h3 className="font-serif text-xl leading-none text-ink md:text-2xl">
          {project.title}
        </h3>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="min-w-0 flex-1 text-sm leading-snug text-ink-soft">
          {project.tagline}
        </p>
        <VisitButton project={project} />
      </div>
    </section>
  );
}

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative w-full max-w-[260px]"
      style={{ filter: "drop-shadow(0 25px 40px rgba(0,0,0,0.28))" }}
    >
      {/* iPhone body: titanium-feel dark bezel */}
      <div className="relative rounded-[2.75rem] bg-ink p-[7px]">
        {/* Screen */}
        <div className="relative aspect-[375/812] overflow-hidden rounded-[2.25rem] bg-white">
          {/* Dynamic Island */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[8px] z-20 h-[18px] w-[72px] -translate-x-1/2 rounded-full bg-ink"
          />
          {children}
        </div>
      </div>
    </div>
  );
}

function VisitButton({ project }: { project: Project }) {
  if (!project.liveUrl) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-3 py-1 text-[10px] uppercase tracking-widest text-ink-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-ink-muted/50" />
        Coming soon
      </span>
    );
  }
  return (
    <a
      href={project.externalUrl ?? project.liveUrl}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-cream transition-colors hover:bg-ink-soft"
    >
      Open live
      <span
        aria-hidden
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: project.accent ?? "#B4513E" }}
      />
    </a>
  );
}

function LivePreview({ project }: { project: Project }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      // Scale by the visible width (375), not the padded width (395), so
      // the content lines up edge-to-edge with the 20px scrollbar gutter
      // clipped off-screen by the parent's overflow-hidden.
      if (w > 0) setScale(w / 375);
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
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          style={{
            width: `${FRAME_WIDTH}px`,
            height: `${FRAME_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left"
          }}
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
