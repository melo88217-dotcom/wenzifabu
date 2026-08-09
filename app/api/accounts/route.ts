import { NextResponse } from "next/server";
import { createPlatformAccountSchema } from "@/lib/domain/schemas";
import { apiError, parseJson } from "@/lib/server/http";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await repository.getSnapshot();
    return NextResponse.json({ accounts: data.platformAccounts });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, createPlatformAccountSchema);
    const account = await repository.createPlatformAccount(input);
    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
