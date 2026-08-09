import { NextResponse } from "next/server";
import { updateArticleSchema } from "@/lib/domain/schemas";
import { apiError, parseJson } from "@/lib/server/http";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ articleId: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { articleId } = await context.params;
    const data = await repository.getSnapshot();
    const article = data.articles.find((item) => item.id === articleId);
    if (!article) {
      return NextResponse.json({ error: "文章不存在" }, { status: 404 });
    }
    const versions = data.articleVersions.filter(
      (version) => version.articleId === articleId
    );
    return NextResponse.json({ article, versions });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { articleId } = await context.params;
    const input = await parseJson(request, updateArticleSchema);
    const article = await repository.updateArticle(articleId, input);
    return NextResponse.json({ article });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { articleId } = await context.params;
    const article = await repository.deleteArticle(articleId);
    return NextResponse.json({ article });
  } catch (error) {
    return apiError(error);
  }
}
