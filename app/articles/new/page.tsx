import { PageHeader } from "@/components/ui";
import { ArticleEditor } from "@/components/article-editor";

export default function NewArticlePage() {
  return (
    <>
      <PageHeader
        eyebrow="EDITOR / 标准文章"
        title="新建图文文章"
        description="正文、图片和平台字段会保存为统一文章版本，不会在这里自动改写内容。"
      />
      <ArticleEditor />
    </>
  );
}
