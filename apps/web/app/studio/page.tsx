"use client";
import { Suspense } from "react";
import { ById } from "@/components/Loader";
import { Studio } from "@/components/Studio";
import { client } from "@/lib/client";
import { T } from "@/components/Headings";

const load = (id: string) => client.getSessionView(id);

export default function StudioPage() {
  return (
    <Suspense fallback={<p className="text-sm text-steel"><T k="load.session" /></p>}>
      <ById load={load} what="session">{(view) => <Studio key={view.session.id} initial={view} />}</ById>
    </Suspense>
  );
}
