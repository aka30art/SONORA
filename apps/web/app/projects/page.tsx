import { ProjectList } from "@/components/ProjectList";
import { ProjectsHeading } from "@/components/Headings";

export default function ProjectsPage() {
  return (
    <div className="space-y-4">
      <ProjectsHeading />
      <ProjectList variant="full" />
    </div>
  );
}
