import { NextResponse } from "next/server";
import { apiError } from "@/lib/server/http";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ jobId: string }>;
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { jobId } = await context.params;
    const job = await repository.deleteDistributionJob(jobId);
    return NextResponse.json({ job });
  } catch (error) {
    return apiError(error);
  }
}
