import { handle } from "@/lib/http";
import { deleteProject, projectDetail, updateProject } from "@/lib/server";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };
export const GET = async (_: Request, { params }: Ctx) => handle(async () => projectDetail((await params).id));
export const PATCH = async (req: Request, { params }: Ctx) => {
  const body = await req.json();
  return handle(async () => updateProject((await params).id, body));
};
export const DELETE = async (_: Request, { params }: Ctx) => handle(async () => deleteProject((await params).id));
