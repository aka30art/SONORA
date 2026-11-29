"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { errorMessage } from "@/lib/client";

/** Reads `?id=` and loads a record client-side, so the page works as a static file. */
export function ById<T>({ load, what, children }: { load: (id: string) => Promise<T | null>; what: string; children: (data: T) => ReactNode }) {
  const id = useSearchParams().get("id") ?? "";
  const [state, setState] = useState<{ id: string; data: T | null; error?: string } | null>(null);
  useEffect(() => {
    let live = true;
    if (!id) return;
    load(id).then((data) => live && setState({ id, data })).catch((e) => live && setState({ id, data: null, error: errorMessage(e) }));
    return () => { live = false; };
  }, [id, load]);

  if (!id) return <Missing what={what} detail="No ID in the address." />;
  if (!state || state.id !== id) return <p className="text-sm text-steel">Loading {what}…</p>;
  if (state.error) return <Missing what={what} detail={state.error} />;
  if (!state.data) return <Missing what={what} detail={`No ${what} with this ID is saved here. On the public site, projects are saved in the browser where you made them.`} />;
  return <>{children(state.data)}</>;
}

function Missing({ what, detail }: { what: string; detail: string }) {
  return (
    <div className="panel max-w-xl space-y-3 p-6" data-testid="not-found">
      <h1 className="text-lg font-semibold">{what[0]!.toUpperCase() + what.slice(1)} not found</h1>
      <p className="text-sm text-steel">{detail}</p>
      <div className="flex gap-2"><Link href="/" className="btn btn-primary">New Beat</Link><Link href="/projects" className="btn">Projects</Link></div>
    </div>
  );
}
