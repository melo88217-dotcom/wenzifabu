import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { TaskBoard } from "@/components/task-board";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const data = await repository.getSnapshot();

  return (
    <>
      <PageHeader
        eyebrow="TASKS / 独立目标状态"
        title="任务进度"
        description="每个平台独立记录填充、草稿、人工检查、失败原因和最终公开地址。"
        actions={
          <Link className="button button-primary" href="/distribution">
            <Plus size={16} />
            新建任务
          </Link>
        }
      />
      <TaskBoard
        initialJobs={data.distributionJobs}
        articles={data.articles}
        accounts={data.platformAccounts}
      />
    </>
  );
}
