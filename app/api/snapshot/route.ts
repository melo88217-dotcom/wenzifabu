import { NextResponse } from "next/server";
import { repository } from "@/lib/server/repository-instance";
import { apiError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await repository.getSnapshot());
  } catch (error) {
    return apiError(error);
  }
}
