import Link from "next/link";
import { listProjects } from "@/lib/service";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await listProjects();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold tracking-tight">Projects</h1><Link href="/" className="btn btn-primary">New Beat</Link></div>
      {projects.length === 0 && <p className="text-steel">No projects yet.</p>}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => (
          <Link key={p.id} href={`/projects/${p.id}`} className="panel block p-4 hover:border-steel">
            <div className="flex items-center justify-between gap-2"><span className="truncate font-medium">{p.name}</span><span className="mono text-xs text-steel">{p.versionCount} version{p.versionCount === 1 ? "" : "s"}</span></div>
            <div className="mt-1 text-xs text-steel">{p.status} · updated {new Date(p.updatedAt).toLocaleString("en-GB", { timeZone: "Europe/London" })}</div>
            {p.tags.length > 0 && <div className="mt-2 text-xs text-steel">{p.tags.join(" · ")}</div>}
          </Link>
        ))}
      </div>
    </div>
  );
}
