import { handle } from "@/lib/http";
import { runCommand } from "@/lib/server";
import type { ClientCommand } from "@/lib/service";

export const dynamic = "force-dynamic";
/** Every studio action goes through the server-side engine, where the rules live. */
export const POST = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const cmd = (await req.json()) as ClientCommand;
  return handle(async () => runCommand((await params).id, cmd));
};
