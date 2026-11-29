"use client";
import { Suspense } from "react";
import { ById } from "@/components/Loader";
import { Studio } from "@/components/Studio";
import { client } from "@/lib/client";

const load = (id: string) => client.getSessionView(id);

export default function StudioPage() {
  return (
    <Suspense fallback={<p className="text-sm text-steel">Loading session…</p>}>
      <ById load={load} what="session">{(view) => <Studio key={view.session.id} initial={view} />}</ById>
    </Suspense>
  );
}
