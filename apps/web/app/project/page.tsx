"use client";
import { Suspense } from "react";
import { ById } from "@/components/Loader";
import { ProjectView } from "@/components/ProjectView";
import { client } from "@/lib/client";
import { T } from "@/components/Headings";

const load = (id: string) => client.projectDetail(id);

export default function ProjectPage() {
  return (
    <Suspense fallback={<p className="text-sm text-steel"><T k="load.project" /></p>}>
      <ById load={load} what="project">{(detail) => <ProjectView key={detail.project.id} initial={detail} />}</ById>
    </Suspense>
  );
}
