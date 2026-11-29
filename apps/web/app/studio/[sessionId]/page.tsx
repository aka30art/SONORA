import { notFound } from "next/navigation";
import { getSessionView } from "@/lib/service";
import { Studio } from "@/components/Studio";

export const dynamic = "force-dynamic";

export default async function StudioPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const view = await getSessionView((await params).sessionId);
  if (!view) notFound();
  return <Studio initial={view} />;
}
