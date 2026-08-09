import { NextResponse } from "next/server";
import { z } from "zod";
import {
  saveAssistantRuntime,
  verifyLocalAssistantToken
} from "@/lib/server/local-assistant";

export const dynamic = "force-dynamic";

const heartbeatSchema = z.object({
  version: z.string().trim().min(1).max(100),
  state: z.enum(["idle", "working", "needs_login", "error", "stopped"]),
  message: z.string().trim().max(500),
  currentTargetId: z.string().trim().max(120).default("")
});

export async function POST(request: Request) {
  if (!verifyLocalAssistantToken(request)) {
    return NextResponse.json({ error: "本地助手令牌无效" }, { status: 401 });
  }

  const payload = heartbeatSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "助手状态格式不正确" }, { status: 400 });
  }

  await saveAssistantRuntime({
    ...payload.data,
    lastSeenAt: new Date().toISOString()
  });
  return NextResponse.json({ ok: true });
}
