import { DistributionBuilder } from "@/components/distribution-builder";
import { PageHeader } from "@/components/ui";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

export default async function DistributionPage({
  searchParams
}: {
  searchParams: Promise<{ article?: string }>;
}) {
  const [data, query] = await Promise.all([
    repository.getSnapshot(),
    searchParams
  ]);

  return (
    <>
      <PageHeader
        eyebrow="DISTRIBUTION / 人工确认"
        title="创建分发任务"
        description="选择文章和已连接账号，先完成兼容性检查，再交给本地发布助手填写。"
      />
      <DistributionBuilder
        articles={data.articles}
        accounts={data.platformAccounts}
        initialArticleId={query.article}
      />
    </>
  );
}
