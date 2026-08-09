import { NextResponse } from "next/server";
import { updatePlatformAccountSchema } from "@/lib/domain/schemas";
import { apiError, parseJson } from "@/lib/server/http";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ accountId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { accountId } = await context.params;
    const input = await parseJson(request, updatePlatformAccountSchema);
    const account = await repository.updatePlatformAccount(accountId, input);
    return NextResponse.json({ account });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { accountId } = await context.params;
    const account = await repository.deletePlatformAccount(accountId);
    return NextResponse.json({ account });
  } catch (error) {
    return apiError(error);
  }
}
