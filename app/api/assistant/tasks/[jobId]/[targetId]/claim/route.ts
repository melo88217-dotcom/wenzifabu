import { NextResponse } from "next/server";
import { verifyLocalAssistantToken } from "@/lib/server/local-assistant";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ jobId: string; targetId: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  if (!verifyLocalAssistantToken(request)) {
    return NextResponse.json({ error: "本地助手令牌无效" }, { status: 401 });
  }
  const { jobId, targetId } = await context.params;
  const job = await repository.claimQueuedJobTarget(jobId, targetId);
  return NextResponse.json({ claimed: Boolean(job), job });
}
