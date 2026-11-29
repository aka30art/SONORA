"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { errorMessage } from "@/lib/client";
import { useI18n } from "@/lib/i18n";

/** Reads `?id=` and loads a record client-side, so the page works as a static file. */
export function ById<T>({ load, what, children }: { load: (id: string) => Promise<T | null>; what: "session" | "project"; children: (data: T) => ReactNode }) {
  const { t, m } = useI18n();
  const id = useSearchParams().get("id") ?? "";
  const [state, setState] = useState<{ id: string; data: T | null; error?: string } | null>(null);
  useEffect(() => {
    let live = true;
    if (!id) return;
    load(id).then((data) => live && setState({ id, data })).catch((e) => live && setState({ id, data: null, error: errorMessage(e) }));
    return () => { live = false; };
  }, [id, load]);

  if (!id) return <Missing what={what} detail={t("missing.noId")} />;
  if (!state || state.id !== id) return <p className="text-sm text-steel">{t(what === "session" ? "load.session" : "load.project")}</p>;
  if (state.error) return <Missing what={what} detail={m(state.error)} />;
  if (!state.data) return <Missing what={what} detail={t(what === "session" ? "missing.session.none" : "missing.project.none")} />;
  return <>{children(state.data)}</>;
}

function Missing({ what, detail }: { what: "session" | "project"; detail: string }) {
  const { t } = useI18n();
  return (
    <div className="panel max-w-xl space-y-3 p-6" data-testid="not-found">
      <h1 className="text-lg font-semibold">{t(what === "session" ? "missing.session" : "missing.project")}</h1>
      <p className="text-sm text-steel">{detail}</p>
      <div className="flex gap-2"><Link href="/" className="btn btn-primary">{t("nav.newBeat")}</Link><Link href="/projects" className="btn">{t("nav.projects")}</Link></div>
    </div>
  );
}
