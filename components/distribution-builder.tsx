"use client";

import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Send, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import type {
  Article,
  PlatformAccount
} from "@/lib/domain/types";
import { validateArticleForPlatform } from "@/lib/domain/compatibility";
import { platformMap } from "@/lib/domain/platforms";
import { PlatformBadge, StatusBadge } from "@/components/ui";

export function DistributionBuilder({
  articles,
  accounts,
  initialArticleId
}: {
  articles: Article[];
  accounts: PlatformAccount[];
  initialArticleId?: string;
}) {
  const router = useRouter();
  const [articleId, setArticleId] = useState(
    initialArticleId && articles.some((item) => item.id === initialArticleId)
      ? initialArticleId
      : articles[0]?.id ?? ""
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const selectedArticle = articles.find((article) => article.id === articleId);
  const selectedAccounts = useMemo(
    () => accounts.filter((account) => selectedIds.includes(account.id)),
    [accounts, selectedIds]
  );
  const compatibility = useMemo(() => {
    if (!selectedArticle) return [];
    const platforms = [
      ...new Set(selectedAccounts.map((account) => account.platform))
    ];
    return platforms.map((platform) => ({
      platform,
      issues: validateArticleForPlatform(selectedArticle, platform)
    }));
  }, [selectedAccounts, selectedArticle]);
  const blockingIssues = compatibility.flatMap((result) =>
    result.issues.filter((issue) => issue.severity === "error")
  );

  function toggle(account: PlatformAccount) {
    if (account.status !== "connected") return;
    setSelectedIds((current) =>
      current.includes(account.id)
        ? current.filter((id) => id !== account.id)
        : [...current, account.id]
    );
  }

  async function createJob() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, accountIds: selectedIds })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "任务创建失败");
      router.push(`/tasks?job=${result.job.id}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "任务创建失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="split-layout">
      <section className="dashboard-stack">
        <article className="card">
          <div className="card-header">
            <div>
              <h2>1. 选择标准文章</h2>
              <p>平台只接收统一文章的一个确定版本</p>
            </div>
          </div>
          <div className="card-body">
            <label className="field">
              <span>待分发文章</span>
              <select
                value={articleId}
                onChange={(event) => {
                  setArticleId(event.target.value);
                  setSelectedIds([]);
                }}
              >
                {articles.map((article) => (
                  <option key={article.id} value={article.id}>
                    {article.title}（第 {article.version} 版）
                  </option>
                ))}
              </select>
            </label>
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2>2. 选择平台账号</h2>
              <p>可同时选择多个平台和同平台下的多个公司账号</p>
            </div>
            <span className="status-badge status-connected">
              已选 {selectedIds.length} 个
            </span>
          </div>
          <div className="card-body selection-list">
            {accounts.map((account) => (
              <label
                className={`selection-card ${
                  selectedIds.includes(account.id) ? "selected" : ""
                } ${account.status !== "connected" ? "disabled" : ""}`}
                key={account.id}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(account.id)}
                  disabled={account.status !== "connected"}
                  onChange={() => toggle(account)}
                />
                <div className="selection-copy">
                  <PlatformBadge platform={account.platform} />
                  <span>
                    {account.displayName} · {account.subjectName}
                  </span>
                </div>
                <StatusBadge status={account.status} />
              </label>
            ))}
          </div>
        </article>
      </section>

      <aside className="card sticky-card">
        <div className="card-header">
          <div>
            <h2>3. 发布前预检</h2>
            <p>先暴露平台差异，再交给本地助手</p>
          </div>
        </div>
        <div className="side-form">
          {selectedAccounts.length === 0 ? (
            <div className="message message-warning">
              请至少选择一个状态正常的平台账号。
            </div>
          ) : (
            <div className="compatibility-list">
              {compatibility.map((result) => (
                <div className="compatibility-item" key={result.platform}>
                  <header>
                    <PlatformBadge platform={result.platform} />
                    {result.issues.some(
                      (issue) => issue.severity === "error"
                    ) ? (
                      <span className="status-badge status-failed">需修正</span>
                    ) : (
                      <span className="status-badge status-connected">
                        可分发
                      </span>
                    )}
                  </header>
                  {result.issues.length > 0 ? (
                    <ul>
                      {result.issues.map((issue) => (
                        <li key={issue.code}>
                          {issue.severity === "error" ? "阻断：" : "提醒："}
                          {issue.message}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="save-line">
                      <Check size={13} />
                      标题、摘要、正文、图片和封面检查通过
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {message ? (
            <div className="message message-error">{message}</div>
          ) : null}

          {blockingIssues.length > 0 ? (
            <div className="message message-error">
              <AlertTriangle size={14} /> 当前有 {blockingIssues.length}{" "}
              个阻断问题，请先返回文章编辑器修正。
            </div>
          ) : null}

          <button
            className="button button-primary"
            type="button"
            disabled={
              busy ||
              !articleId ||
              selectedIds.length === 0 ||
              blockingIssues.length > 0
            }
            onClick={createJob}
          >
            <Send size={16} />
            {busy ? "正在创建任务…" : "创建填充任务"}
          </button>
          <div className="save-line">
            <ShieldCheck size={13} />
            任务只负责填充与保存草稿，不点击最终发布
          </div>
          {selectedAccounts.length > 0 ? (
            <small style={{ color: "var(--muted)", lineHeight: 1.6 }}>
              将创建 {selectedAccounts.length} 个独立目标：
              {selectedAccounts
                .map((account) => platformMap[account.platform].name)
                .join("、")}
            </small>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
