import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Clock,
  Send,
  UserRoundCheck
} from "lucide-react";
import { repository } from "@/lib/server/repository-instance";
import {
  formatDate,
  PageHeader,
  PlatformBadge,
  StatusBadge
} from "@/components/ui";
import { platformMap } from "@/lib/domain/platforms";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await repository.getSnapshot();
  const pendingTargets = data.distributionJobs.flatMap((job) =>
    job.targets.filter((target) =>
      ["queued", "filling", "waiting_review", "draft_saved"].includes(
        target.status
      )
    )
  );
  const connectedAccounts = data.platformAccounts.filter(
    (account) => account.status === "connected"
  );
  const expiredAccounts = data.platformAccounts.filter(
    (account) => account.status === "expired"
  );
  const publishedArticles = data.articles.filter(
    (article) => article.status === "published"
  );
  const currentJob = data.distributionJobs[0];
  const currentArticle = data.articles.find(
    (article) => article.id === currentJob?.articleId
  );

  const bars = [42, 65, 50, 82, 61, 47, 73];

  return (
    <>
      <PageHeader
        eyebrow="TODAY / 运营概览"
        title="下午好，韩经理"
        description={`今天有 ${pendingTargets.length} 个平台任务待处理，${connectedAccounts.length} 个平台账号状态正常。`}
        actions={
          <>
            <Link className="button button-secondary" href="/accounts">
              <UserRoundCheck size={16} />
              检查账号
            </Link>
            <Link className="button button-primary" href="/articles/new">
              <Send size={16} />
              新建文章
            </Link>
          </>
        }
      />

      <section className="metric-grid" aria-label="运营指标">
        <article className="card metric-card">
          <header>
            <span>文章总数</span>
            <i>
              <Send size={16} />
            </i>
          </header>
          <strong>{data.articles.length}</strong>
          <footer>
            <b>+{publishedArticles.length}</b> 已完成发布归档
          </footer>
        </article>
        <article className="card metric-card">
          <header>
            <span>待人工确认</span>
            <i>
              <Clock size={16} />
            </i>
          </header>
          <strong>{pendingTargets.length}</strong>
          <footer>每个平台都必须由运营人员最终确认</footer>
        </article>
        <article className="card metric-card">
          <header>
            <span>账号连接率</span>
            <i>
              <Check size={16} />
            </i>
          </header>
          <strong>
            {Math.round(
              (connectedAccounts.length / data.platformAccounts.length) * 100
            )}
            %
          </strong>
          <footer>
            <b>{connectedAccounts.length}</b> 个账号可创建分发任务
          </footer>
        </article>
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-stack">
          <article className="card">
            <div className="card-header">
              <div>
                <h2>正在处理</h2>
                <p>最近创建的分发任务</p>
              </div>
              <Link className="text-link" href="/tasks">
                查看全部
              </Link>
            </div>
            {currentJob && currentArticle ? (
              <div>
                <div className="task-row">
                  <div className="row-copy">
                    <strong>{currentArticle.title}</strong>
                    <span>
                      创建于 {formatDate(currentJob.createdAt)} ·{" "}
                      {currentJob.targets.length} 个目标
                    </span>
                  </div>
                  <StatusBadge status={currentJob.status} />
                </div>
                {currentJob.targets.map((target) => (
                  <div className="task-row" key={target.id}>
                    <PlatformBadge platform={target.platform} />
                    <div className="row-copy">
                      <strong>{platformMap[target.platform].description}</strong>
                      <span>更新于 {formatDate(target.updatedAt)}</span>
                    </div>
                    <StatusBadge status={target.status} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">暂时没有分发任务</div>
            )}
          </article>

          <article className="card">
            <div className="card-header">
              <div>
                <h2>近 7 天渠道覆盖</h2>
                <p>成功生成平台草稿或待发布页面的数量</p>
              </div>
              <span className="status-badge status-connected">发布量</span>
            </div>
            <div className="card-body">
              <div className="stat-bars">
                {bars.map((height, index) => (
                  <div className="stat-bar" key={`day-${index}`}>
                    <i style={{ height: `${height}%` }} />
                    <span>
                      {
                        ["周一", "周二", "周三", "周四", "周五", "周六", "今天"][
                          index
                        ]
                      }
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>

        <div className="dashboard-stack">
          <article className="card">
            <div className="card-header">
              <div>
                <h2>待处理事项</h2>
                <p>优先处理会影响今天发布的事项</p>
              </div>
              <span className="status-badge status-waiting_review">
                {expiredAccounts.length + pendingTargets.length} 项
              </span>
            </div>
            <div className="issue-list">
              {expiredAccounts.map((account) => (
                <div className="issue-row" key={account.id}>
                  <span className="issue-icon">
                    <AlertTriangle size={15} />
                  </span>
                  <div className="row-copy">
                    <strong>{platformMap[account.platform].name}登录已过期</strong>
                    <span>{account.displayName}需要管理员重新验证</span>
                  </div>
                  <Link className="text-link" href="/accounts">
                    处理
                  </Link>
                </div>
              ))}
              <div className="issue-row">
                <span className="issue-icon good">
                  <Check size={15} />
                </span>
                <div className="row-copy">
                  <strong>本地数据与任务服务正常</strong>
                  <span>当前为安全演示模式，不保存平台密码</span>
                </div>
                <Link className="text-link" href="/assistant">
                  查看
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
