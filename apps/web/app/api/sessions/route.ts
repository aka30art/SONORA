import { handle } from "@/lib/http";
import { startSession } from "@/lib/service";

export const dynamic = "force-dynamic";
/** NEW BEAT */
export const POST = async (req: Request) => {
  const body = (await req.json().catch(() => ({}))) as Parameters<typeof startSession>[0];
  return handle(() => startSession(body));
};
