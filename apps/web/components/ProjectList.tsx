"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { client, errorMessage, type ProjectSummary } from "@/lib/client";
import { projectHref } from "@/lib/routes";

const fmt = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Europe/London" });

/** Projects list, loaded through the client (API in dev, this browser on GitHub Pages). */
export function ProjectList({ variant, limit }: { variant: "recent" | "full"; limit?: number }) {
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    client.listProjects().then((p) => setProjects(limit ? p.slice(0, limit) : p)).catch((e) => setError(errorMessage(e)));
  }, [limit]);

  if (error) return <p className="text-sm text-error">{error}</p>;
  if (!projects) return <p className="text-sm text-steel">Loading projects…</p>;
  if (projects.length === 0) return <p className="text-sm text-steel">{variant === "recent" ? "No projects yet. Start a beat and it is saved here." : "No projects yet."}</p>;

  if (variant === "recent") {
    return (
      <>
        {projects.map((p) => (
          <Link key={p.id} href={projectHref(p.id)} className="panel block p-3 hover:border-steel">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm">{p.name}</span>
              <span className="mono text-xs text-steel">v{p.versionCount}</span>
            </div>
            <div className="mt-1 text-xs text-steel">{p.status}</div>
          </Link>
        ))}
      </>
    );
  }
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((p) => (
        <Link key={p.id} href={projectHref(p.id)} className="panel block p-4 hover:border-steel">
          <div className="flex items-center justify-between gap-2"><span className="truncate font-medium">{p.name}</span><span className="mono text-xs text-steel">{p.versionCount} version{p.versionCount === 1 ? "" : "s"}</span></div>
          <div className="mt-1 text-xs text-steel">{p.status} · updated {fmt(p.updatedAt)}</div>
          {p.tags.length > 0 && <div className="mt-2 text-xs text-steel">{p.tags.join(" · ")}</div>}
        </Link>
      ))}
    </div>
  );
}
