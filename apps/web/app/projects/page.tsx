import Link from "next/link";
import { ProjectList } from "@/components/ProjectList";

export default function ProjectsPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold tracking-tight">Projects</h1><Link href="/" className="btn btn-primary">New Beat</Link></div>
      <ProjectList variant="full" />
    </div>
  );
}
