import { handle } from "@/lib/http";
import { addGenerationNote } from "@/lib/service";

export const dynamic = "force-dynamic";
export const POST = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const body = (await req.json()) as { text: string; rating?: number; symptoms?: string[] };
  return handle(async () => addGenerationNote((await params).id, body));
};
