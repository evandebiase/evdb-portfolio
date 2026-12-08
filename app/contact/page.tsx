"use client";

import { useState } from "react";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

export default function ContactPage() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status.kind === "sending") return;

    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      company: "",
      intent: "New project",
      message: String(form.get("message") ?? ""),
      website: String(form.get("website") ?? "")
    };

    setStatus({ kind: "sending" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setStatus({
          kind: "error",
          message:
            data.error ??
            "Something went wrong on our end. Email evandebiase@gmail.com directly."
        });
        return;
      }

      setStatus({ kind: "sent" });
      (e.target as HTMLFormElement).reset();
    } catch {
      setStatus({
        kind: "error",
        message:
          "Couldn't reach the server. Email evandebiase@gmail.com directly."
      });
    }
  };

  return (
    <section className="flex min-h-[calc(100vh-72px)] items-center pb-10 pt-24 md:pt-28">
      <div className="mx-auto w-full max-w-5xl px-6 md:px-12">
        <div className="grid grid-cols-1 gap-x-16 gap-y-8 md:grid-cols-5 md:items-start">
          <div className="md:col-span-2">
            <h1 className="text-5xl font-medium leading-[1.05] tracking-tight text-ink md:text-6xl">
              Let's <span className="font-light text-ink-muted">talk.</span>
            </h1>
            <p className="mt-5 text-base text-ink-soft md:text-lg">
              Tell me what you're building. Reply within one business day.
            </p>
            <a
              href="mailto:evandebiase@gmail.com"
              className="mt-5 inline-block text-sm text-ink underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink"
            >
              evandebiase@gmail.com
            </a>
          </div>

          <form onSubmit={onSubmit} className="grid grid-cols-1 gap-5 md:col-span-3">
            <Field label="Name" name="name" required />
            <Field label="Email" name="email" type="email" required />
            <Field label="Message" name="message" textarea required />

            {/* Honeypot: hidden from humans, irresistible to bots. */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div>
              <button
                type="submit"
                disabled={status.kind === "sending" || status.kind === "sent"}
                className="inline-flex items-center rounded-full bg-ink px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status.kind === "sending"
                  ? "Sending…"
                  : status.kind === "sent"
                  ? "Sent"
                  : "Send inquiry"}
              </button>

              {status.kind === "sent" && (
                <p className="mt-3 text-sm text-ink-soft">
                  Thanks. Your note is on its way.
                </p>
              )}
              {status.kind === "error" && (
                <p className="mt-3 text-sm text-clay">{status.message}</p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  name,
  type = "text",
  textarea,
  required
}: {
  label: string;
  name: string;
  type?: string;
  textarea?: boolean;
  required?: boolean;
}) {
  const baseClasses =
    "mt-1.5 w-full border-0 border-b border-ink/20 bg-transparent py-2 text-base text-ink placeholder-ink-muted/40 outline-none transition-colors focus:border-ink";
  return (
    <label className="block">
      <span className="text-eyebrow uppercase text-ink-muted">
        {label}
        {required && <span className="ml-1 text-clay">*</span>}
      </span>
      {textarea ? (
        <textarea name={name} required={required} rows={3} className={baseClasses} />
      ) : (
        <input name={name} type={type} required={required} className={baseClasses} />
      )}
    </label>
  );
}
