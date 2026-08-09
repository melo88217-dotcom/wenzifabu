import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/article-editor";
import { PageHeader } from "@/components/ui";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

export default async function EditArticlePage({
  params
}: {
  params: Promise<{ articleId: string }>;
}) {
  const { articleId } = await params;
  const data = await repository.getSnapshot();
  const article = data.articles.find((item) => item.id === articleId);
  if (!article) notFound();

  return (
    <>
      <PageHeader
        eyebrow={`EDITOR / VERSION ${article.version}`}
        title="编辑图文文章"
        description="每次保存都会创建历史版本；最终发布仍需在各平台页面人工确认。"
      />
      <ArticleEditor article={article} />
    </>
  );
}
