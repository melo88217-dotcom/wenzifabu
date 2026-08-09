import { NextResponse } from "next/server";
import { updateJobTargetSchema } from "@/lib/domain/schemas";
import { apiError, parseJson } from "@/lib/server/http";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ jobId: string; targetId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { jobId, targetId } = await context.params;
    const input = await parseJson(request, updateJobTargetSchema);
    const job = await repository.updateJobTarget(jobId, targetId, input);
    return NextResponse.json({ job });
  } catch (error) {
    return apiError(error);
  }
}
