"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { client, errorMessage, type ProjectSummary } from "@/lib/client";
import { projectHref } from "@/lib/routes";
import { useI18n } from "@/lib/i18n";
import { HTML_LANG, projectName, type Locale, type UiKey } from "@sonora/i18n";

const fmt = (iso: string, l: Locale) => new Date(iso).toLocaleString(HTML_LANG[l], { timeZone: "Europe/London" });

/** Projects list, loaded through the client (API in dev, this browser on GitHub Pages). */
export function ProjectList({ variant, limit }: { variant: "recent" | "full"; limit?: number }) {
  const { t, tp, m, locale } = useI18n();
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    client.listProjects().then((p) => setProjects(limit ? p.slice(0, limit) : p)).catch((e) => setError(errorMessage(e)));
  }, [limit]);

  if (error) return <p className="text-sm text-error">{m(error)}</p>;
  if (!projects) return <p className="text-sm text-steel">{t("projects.loading")}</p>;
  if (projects.length === 0) return <p className="text-sm text-steel">{t(variant === "recent" ? "projects.emptyRecent" : "projects.empty")}</p>;

  if (variant === "recent") {
    return (
      <>
        {projects.map((p) => (
          <Link key={p.id} href={projectHref(p.id)} className="panel block p-3 hover:border-steel">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm">{projectName(p.name, locale)}</span>
              <span className="mono text-xs text-steel">v{p.versionCount}</span>
            </div>
            <div className="mt-1 text-xs text-steel">{t(`status.${p.status}` as UiKey)}</div>
          </Link>
        ))}
      </>
    );
  }
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((p) => (
        <Link key={p.id} href={projectHref(p.id)} className="panel block p-4 hover:border-steel">
          <div className="flex items-center justify-between gap-2"><span className="truncate font-medium">{projectName(p.name, locale)}</span><span className="mono text-xs text-steel">{tp("projects.versionCount", p.versionCount)}</span></div>
          <div className="mt-1 text-xs text-steel">{t(`status.${p.status}` as UiKey)} · {t("projects.updated", { date: fmt(p.updatedAt, locale) })}</div>
          {p.tags.length > 0 && <div className="mt-2 text-xs text-steel">{p.tags.join(" · ")}</div>}
        </Link>
      ))}
    </div>
  );
}
