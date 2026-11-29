import { StartScreen } from "@/components/StartScreen";
import { ProjectList } from "@/components/ProjectList";
import { T } from "@/components/Headings";

export default function Home() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <StartScreen />
      <aside className="space-y-3">
        <div className="eyebrow"><T k="home.recent" /></div>
        <ProjectList variant="recent" limit={6} />
      </aside>
    </div>
  );
}
