import { NextResponse } from "next/server";
import { verifyLocalAssistantToken } from "@/lib/server/local-assistant";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!verifyLocalAssistantToken(request)) {
    return NextResponse.json({ error: "本地助手令牌无效" }, { status: 401 });
  }
  const data = await repository.getSnapshot();
  return NextResponse.json({
    accounts: data.platformAccounts.map((account) => ({
      id: account.id,
      platform: account.platform,
      displayName: account.displayName,
      publisherUrl: account.publisherUrl
    }))
  });
}
