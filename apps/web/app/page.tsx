import { StartScreen } from "@/components/StartScreen";
import { ProjectList } from "@/components/ProjectList";

export default function Home() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <StartScreen />
      <aside className="space-y-3">
        <div className="eyebrow">Recent projects</div>
        <ProjectList variant="recent" limit={6} />
      </aside>
    </div>
  );
}
