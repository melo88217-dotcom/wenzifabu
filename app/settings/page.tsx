import {
  Building2,
  FileClock,
  KeyRound,
  ShieldCheck,
  UsersRound
} from "lucide-react";
import { PageHeader, formatDate } from "@/components/ui";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const data = await repository.getSnapshot();
  const organization = data.organizations[0];

  return (
    <>
      <PageHeader
        eyebrow="SETTINGS / 企业空间"
        title="系统设置与安全"
        description="管理组织信息、成员角色和审计记录；敏感登录信息不进入网页端。"
      />

      <section className="metric-grid">
        <article className="card metric-card">
          <header>
            <span>组织空间</span>
            <i>
              <Building2 size={16} />
            </i>
          </header>
          <strong style={{ fontSize: 20 }}>{organization.name}</strong>
          <footer>{organization.city} · 企业管理员空间</footer>
        </article>
        <article className="card metric-card">
          <header>
            <span>成员</span>
            <i>
              <UsersRound size={16} />
            </i>
          </header>
          <strong>{data.users.length}</strong>
          <footer>支持管理员、编辑和发布员三种角色</footer>
        </article>
        <article className="card metric-card">
          <header>
            <span>审计记录</span>
            <i>
              <FileClock size={16} />
            </i>
          </header>
          <strong>{data.auditLogs.length}</strong>
          <footer>文章、账号和任务变更均可追溯</footer>
        </article>
        <article className="card metric-card">
          <header>
            <span>平台密码入库</span>
            <i>
              <ShieldCheck size={16} />
            </i>
          </header>
          <strong>0</strong>
          <footer>Cookie 与浏览器会话只允许留在本机</footer>
        </article>
      </section>

      <div className="split-layout">
        <section className="dashboard-stack">
          <article className="card">
            <div className="card-header">
              <div>
                <h2>组织配置</h2>
                <p>后续可接入企业单点登录与多组织空间</p>
              </div>
            </div>
            <div className="card-body form-grid">
              <label className="field">
                <span>公司名称</span>
                <input defaultValue={organization.name} readOnly />
              </label>
              <label className="field">
                <span>城市</span>
                <input defaultValue={organization.city} readOnly />
              </label>
              <label className="field field-full">
                <span>公司官网</span>
                <input defaultValue={organization.website} readOnly />
              </label>
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div>
                <h2>最近审计记录</h2>
                <p>服务器只记录业务动作和状态变化</p>
              </div>
            </div>
            <div className="audit-list">
              {data.auditLogs.slice(0, 10).map((log) => (
                <div className="audit-row" key={log.id}>
                  <time>{formatDate(log.createdAt)}</time>
                  <strong>{log.action}</strong>
                  <span>{log.detail}</span>
                </div>
              ))}
            </div>
          </article>
        </section>

        <aside className="card sticky-card">
          <div className="card-header">
            <div>
              <h2>安全基线</h2>
              <p>进入真实平台接入前必须保持</p>
            </div>
          </div>
          <div className="issue-list">
            {[
              ["服务器不保存平台密码", KeyRound],
              ["不上传完整 Cookie 或浏览器 Profile", ShieldCheck],
              ["任务使用短时签名与最小权限", ShieldCheck],
              ["最终发布必须由人点击确认", UsersRound]
            ].map(([label, Icon]) => {
              const ItemIcon = Icon;
              return (
                <div className="issue-row" key={label as string}>
                  <span className="issue-icon good">
                    <ItemIcon size={15} />
                  </span>
                  <div className="row-copy">
                    <strong>{label as string}</strong>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </>
  );
}
