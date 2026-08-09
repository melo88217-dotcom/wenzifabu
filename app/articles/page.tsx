import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { ArticleTable } from "@/components/article-table";
import { repository } from "@/lib/server/repository-instance";
import { PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  const data = await repository.getSnapshot();

  return (
    <>
      <PageHeader
        eyebrow="CONTENT / 统一文章来源"
        title="文章中心"
        description="文章只录入一次，平台差异在创建分发任务时处理。"
        actions={
          <Link className="button button-primary" href="/articles/new">
            <FilePlus2 size={16} />
            新建文章
          </Link>
        }
      />

      <div className="filters" aria-label="文章状态筛选">
        <button className="filter-chip active" type="button">
          全部 {data.articles.length}
        </button>
        <button className="filter-chip" type="button">
          草稿 {data.articles.filter((item) => item.status === "draft").length}
        </button>
        <button className="filter-chip" type="button">
          待分发 {data.articles.filter((item) => item.status === "ready").length}
        </button>
        <button className="filter-chip" type="button">
          分发中 {data.articles.filter((item) => item.status === "distributing").length}
        </button>
        <button className="filter-chip" type="button">
          已发布 {data.articles.filter((item) => item.status === "published").length}
        </button>
      </div>

      <ArticleTable
        initialArticles={data.articles}
        distributionJobs={data.distributionJobs}
      />
    </>
  );
}
