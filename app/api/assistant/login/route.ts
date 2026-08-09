import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  acknowledgeLoginRequest,
  enqueueLoginRequest,
  getLoginRequests,
  verifyLocalAssistantToken
} from "@/lib/server/local-assistant";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

const requestSchema = z.object({ accountId: z.string().trim().min(1) });
const acknowledgeSchema = z.object({ requestId: z.string().trim().min(1) });

export async function POST(request: Request) {
  if (verifyLocalAssistantToken(request)) {
    const input = acknowledgeSchema.safeParse(await request.json());
    if (!input.success) {
      return NextResponse.json({ error: "登录请求格式不正确" }, { status: 400 });
    }
    await acknowledgeLoginRequest(input.data.requestId);
    return NextResponse.json({ ok: true });
  }

  const input = requestSchema.safeParse(await request.json());
  if (!input.success) {
    return NextResponse.json({ error: "请选择平台账号" }, { status: 400 });
  }
  const data = await repository.getSnapshot();
  const account = data.platformAccounts.find(
    (item) => item.id === input.data.accountId
  );
  if (!account) {
    return NextResponse.json({ error: "平台账号不存在" }, { status: 404 });
  }
  if (!account.publisherUrl) {
    return NextResponse.json({ error: "该账号尚未配置发布后台地址" }, { status: 400 });
  }

  const loginRequest = {
    id: randomUUID(),
    accountId: account.id,
    requestedAt: new Date().toISOString()
  };
  await enqueueLoginRequest(loginRequest);
  return NextResponse.json({ request: loginRequest }, { status: 201 });
}

export async function GET(request: Request) {
  if (!verifyLocalAssistantToken(request)) {
    return NextResponse.json({ error: "本地助手令牌无效" }, { status: 401 });
  }
  return NextResponse.json({ requests: await getLoginRequests() });
}
