import { NextResponse } from "next/server";
import { createDistributionJobSchema } from "@/lib/domain/schemas";
import { apiError, parseJson } from "@/lib/server/http";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await repository.getSnapshot();
    return NextResponse.json({ jobs: data.distributionJobs });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, createDistributionJobSchema);
    const job = await repository.createDistributionJob(input);
    return NextResponse.json({ job }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
