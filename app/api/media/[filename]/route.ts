import { NextResponse } from "next/server";
import { apiError } from "@/lib/server/http";
import { readStoredImage } from "@/lib/server/media";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ filename: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { filename } = await context.params;
    const image = await readStoredImage(filename);
    if (!image) {
      return NextResponse.json({ error: "图片不存在" }, { status: 404 });
    }

    return new NextResponse(new Uint8Array(image.contents), {
      headers: {
        "Content-Type": image.mimeType,
        "Content-Length": String(image.contents.byteLength),
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": `inline; filename="${filename}"`
      }
    });
  } catch (error) {
    return apiError(error);
  }
}
