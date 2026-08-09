import { NextResponse } from "next/server";
import { getAssistantRuntime } from "@/lib/server/local-assistant";

export const dynamic = "force-dynamic";

const staleAfterMs = 12_000;

export async function GET() {
  const runtime = await getAssistantRuntime();
  const lastSeenAt = runtime ? new Date(runtime.lastSeenAt).getTime() : 0;
  const online = Boolean(lastSeenAt && Date.now() - lastSeenAt < staleAfterMs);

  return NextResponse.json({
    online,
    runtime: online ? runtime : null,
    staleAfterMs
  });
}
