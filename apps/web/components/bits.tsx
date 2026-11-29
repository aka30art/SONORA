"use client";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

export function LockIcon({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  return (
    <svg aria-label={t("side.locked")} role="img" viewBox="0 0 16 16" className={`inline-block h-3.5 w-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="7" width="10" height="7" rx="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}

export function Tag({ children, tone = "steel" }: { children: ReactNode; tone?: "steel" | "cyan" | "bone" | "warning" | "error" }) {
  const cls = {
    steel: "border-graphite-raised text-steel",
    cyan: "border-cyan text-cyan",
    bone: "border-bone text-bone",
    warning: "border-warning text-warning",
    error: "border-error text-error",
  }[tone];
  return <span className={`mono inline-flex items-center gap-1 rounded border px-1.5 py-px text-[10px] uppercase tracking-wider ${cls}`}>{children}</span>;
}

export function Section({ title, eyebrow, children, actions }: { title?: string; eyebrow?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="panel p-5">
      {(title || eyebrow || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            {title && <h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
