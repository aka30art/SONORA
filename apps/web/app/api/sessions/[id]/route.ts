import { handle } from "@/lib/http";
import { getSessionView } from "@/lib/service";

export const dynamic = "force-dynamic";
export const GET = async (_: Request, { params }: { params: Promise<{ id: string }> }) => handle(async () => getSessionView((await params).id));
