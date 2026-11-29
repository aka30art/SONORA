import { handle } from "@/lib/http";
import { recordCopy } from "@/lib/service";

export const dynamic = "force-dynamic";
export const POST = async (_: Request, { params }: { params: Promise<{ id: string }> }) => handle(async () => recordCopy((await params).id));
