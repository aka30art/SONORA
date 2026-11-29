import Link from "next/link";
import { listProjects } from "@/lib/service";
import { StartScreen } from "@/components/StartScreen";

export const dynamic = "force-dynamic";

export default async function Home() {
  const projects = (await listProjects()).slice(0, 6);
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <StartScreen />
      <aside className="space-y-3">
        <div className="eyebrow">Recent projects</div>
        {projects.length === 0 && <p className="text-sm text-steel">No projects yet. Start a beat and it is saved here.</p>}
        {projects.map((p) => (
          <Link key={p.id} href={`/projects/${p.id}`} className="panel block p-3 hover:border-steel">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm">{p.name}</span>
              <span className="mono text-xs text-steel">v{p.versionCount}</span>
            </div>
            <div className="mt-1 text-xs text-steel">{p.status}</div>
          </Link>
        ))}
      </aside>
    </div>
  );
}
