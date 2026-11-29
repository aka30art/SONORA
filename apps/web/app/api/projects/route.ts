import { handle } from "@/lib/http";
import { createProject, listProjects } from "@/lib/service";

export const dynamic = "force-dynamic";
export const GET = () => handle(() => listProjects());
export const POST = async (req: Request) => {
  const body = (await req.json().catch(() => ({}))) as { name?: string };
  return handle(() => createProject(body.name ?? ""));
};
