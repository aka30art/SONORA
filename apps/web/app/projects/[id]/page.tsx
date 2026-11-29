import { notFound } from "next/navigation";
import { projectDetail } from "@/lib/service";
import { ProjectView } from "@/components/ProjectView";

export const dynamic = "force-dynamic";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const detail = await projectDetail((await params).id);
  if (!detail) notFound();
  return <ProjectView initial={detail} />;
}
