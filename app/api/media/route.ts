import { NextResponse } from "next/server";
import { apiError } from "@/lib/server/http";
import { storeUploadedImage } from "@/lib/server/media";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const entry = formData.get("file");
    if (
      !entry ||
      typeof entry === "string" ||
      typeof entry.arrayBuffer !== "function" ||
      typeof entry.name !== "string" ||
      typeof entry.size !== "number"
    ) {
      throw new Error("请选择要上传的图片文件。");
    }

    const media = await storeUploadedImage(entry);
    return NextResponse.json({ media }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
