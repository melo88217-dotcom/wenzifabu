import { NextResponse } from "next/server";
import { z } from "zod";
import { platformIds } from "@/lib/domain/types";
import { validateArticleForPlatform } from "@/lib/domain/compatibility";
import { apiError, parseJson } from "@/lib/server/http";
import { repository } from "@/lib/server/repository-instance";

const schema = z.object({
  articleId: z.string().min(1),
  platforms: z.array(z.enum(platformIds)).min(1)
});

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, schema);
    const data = await repository.getSnapshot();
    const article = data.articles.find((item) => item.id === input.articleId);
    if (!article) throw new Error("文章不存在");

    return NextResponse.json({
      results: input.platforms.map((platform) => ({
        platform,
        issues: validateArticleForPlatform(article, platform)
      }))
    });
  } catch (error) {
    return apiError(error);
  }
}
