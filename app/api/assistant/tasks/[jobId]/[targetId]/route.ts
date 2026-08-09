import { NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/server/repository-instance";
import { verifyLocalAssistantToken } from "@/lib/server/local-assistant";

export const dynamic = "force-dynamic";

const resultSchema = z.object({
  status: z.enum(["filling", "draft_saved", "waiting_review", "login_required", "failed"]),
  draftUrl: z.string().url().optional().or(z.literal("")),
  screenshotPath: z.string().trim().max(2048).optional(),
  errorMessage: z.string().trim().max(1000).optional()
});

interface RouteContext {
  params: Promise<{ jobId: string; targetId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!verifyLocalAssistantToken(request)) {
    return NextResponse.json({ error: "本地助手令牌无效" }, { status: 401 });
  }
  const input = resultSchema.safeParse(await request.json());
  if (!input.success) {
    return NextResponse.json({ error: "助手任务结果格式不正确" }, { status: 400 });
  }
  const { jobId, targetId } = await context.params;
  const job = await repository.updateJobTarget(jobId, targetId, input.data);
  return NextResponse.json({ job });
}
