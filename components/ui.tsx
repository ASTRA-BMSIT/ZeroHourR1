"use client";

import { useEffect, useState } from "react";

export function PageHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-8">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">
        {title}
        <span className="text-accent">.</span>
      </h1>
      {children && <div className="mt-3 max-w-2xl text-ink-2">{children}</div>}
    </header>
  );
}

const NOTICE_STYLES = {
  info: "border-line text-ink-2",
  success: "border-olive text-ink",
  warning: "border-accent text-accent-hi",
  error: "border-danger text-danger-hi",
};

export function Notice({
  tone = "info",
  children,
}: {
  tone?: keyof typeof NOTICE_STYLES;
  children: React.ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`border-l-2 bg-bg-2/90 px-4 py-3 ${NOTICE_STYLES[tone]}`}
    >
      {children}
    </div>
  );
}

export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <p role="status" className="eyebrow animate-pulse py-6">
      {label}…
    </p>
  );
}

export function Pill({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "good" | "warn" | "bad";
  children: React.ReactNode;
}) {
  const styles = {
    neutral: "border-line text-ink-2",
    good: "border-olive text-ink bg-olive/20",
    warn: "border-accent text-accent-hi",
    bad: "border-danger text-danger-hi",
  };
  return (
    <span
      className={`inline-block whitespace-nowrap border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

/** A button that asks for a second click before doing something hard to undo. */
export function ConfirmButton({
  onConfirm,
  confirmLabel,
  className = "btn btn-danger btn-sm",
  disabled,
  children,
}: {
  onConfirm: () => void;
  confirmLabel: string;
  className?: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      className={className}
      disabled={disabled}
      onClick={() => {
        if (armed) onConfirm();
        setArmed(!armed);
      }}
    >
      {armed ? confirmLabel : children}
    </button>
  );
}
