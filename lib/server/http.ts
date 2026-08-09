import { NextResponse } from "next/server";
import type { ZodType } from "zod";

export async function parseJson<T>(
  request: Request,
  schema: ZodType<T>
): Promise<T> {
  const body = await request.json().catch(() => {
    throw new Error("请求内容不是有效的 JSON");
  });
  return schema.parse(body);
}

export function apiError(error: unknown): NextResponse {
  const issues =
    typeof error === "object" &&
    error !== null &&
    "issues" in error &&
    Array.isArray((error as { issues?: unknown[] }).issues)
      ? (error as { issues: Array<{ message?: string; path?: unknown[] }> })
          .issues
      : null;

  if (issues) {
    return NextResponse.json(
      {
        error: "输入内容不符合要求",
        issues: issues.map((issue) => ({
          message: issue.message ?? "输入有误",
          field: issue.path?.join(".") ?? ""
        }))
      },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      error: error instanceof Error ? error.message : "服务器处理请求失败"
    },
    { status: 400 }
  );
}
