"use client";

import Link from "next/link";
import { PencilLine, Send, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Article, DistributionJob } from "@/lib/domain/types";
import {
  formatDate,
  PlatformBadge,
  StatusBadge
} from "@/components/ui";

export function ArticleTable({
  initialArticles,
  distributionJobs
}: {
  initialArticles: Article[];
  distributionJobs: DistributionJob[];
}) {
  const router = useRouter();
  const [articles, setArticles] = useState(initialArticles);
  const [busyArticleId, setBusyArticleId] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const targetsByArticle = new Map<string, DistributionJob["targets"]>();
  for (const job of distributionJobs) {
    const current = targetsByArticle.get(job.articleId) ?? [];
    targetsByArticle.set(job.articleId, [...current, ...job.targets]);
  }

  async function deleteArticle(article: Article) {
    const relatedJobs = distributionJobs.filter(
      (job) => job.articleId === article.id
    );
    const confirmed = window.confirm(
      `确定删除“${article.title}”吗？本地版本和 ${relatedJobs.length} 个分发任务会一并清理；已发布的外部内容不会被删除。此操作不能恢复。`
    );
    if (!confirmed) return;

    setBusyArticleId(article.id);
    setMessage("");
    try {
      const response = await fetch(`/api/articles/${article.id}`, {
        method: "DELETE"
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "删除文章失败");
      }

      setArticles((current) =>
        current.filter((item) => item.id !== article.id)
      );
      setIsError(false);
      setMessage(`已删除“${article.title}”。`);
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "删除文章失败");
    } finally {
      setBusyArticleId("");
    }
  }

  return (
    <>
      {message ? (
        <div
          className={`message ${isError ? "message-error" : "message-success"}`}
          role="status"
          style={{ marginBottom: 16 }}
        >
          {message}
        </div>
      ) : null}

      {articles.length === 0 ? (
        <article className="card empty-state">
          <div>
            <strong>还没有文章</strong>
            <span>点击右上角“新建文章”开始创建。</span>
          </div>
        </article>
      ) : (
        <article className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>文章</th>
                  <th>状态</th>
                  <th>标签</th>
                  <th>平台目标</th>
                  <th>更新时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((article) => {
                  const targets = targetsByArticle.get(article.id) ?? [];
                  const isDeleting = busyArticleId === article.id;
                  return (
                    <tr key={article.id}>
                      <td className="title-cell">
                        <strong>{article.title}</strong>
                        <span>
                          {article.author || "未设置作者"} · 第 {article.version} 版
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={article.status} />
                      </td>
                      <td>{article.tags.slice(0, 2).join(" · ") || "—"}</td>
                      <td>
                        {targets.length > 0 ? (
                          <div className="platform-stack">
                            {targets.slice(0, 5).map((target) => (
                              <PlatformBadge
                                key={target.id}
                                platform={target.platform}
                                showName={false}
                              />
                            ))}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>{formatDate(article.updatedAt)}</td>
                      <td>
                        <div className="inline-actions">
                          <Link
                            className="button button-secondary button-small"
                            href={`/articles/${article.id}`}
                          >
                            <PencilLine size={13} />
                            编辑
                          </Link>
                          <Link
                            className="button button-ghost button-small"
                            href={`/distribution?article=${article.id}`}
                          >
                            <Send size={13} />
                            分发
                          </Link>
                          <button
                            className="button button-danger button-small"
                            type="button"
                            disabled={isDeleting}
                            onClick={() => deleteArticle(article)}
                          >
                            <Trash2 size={13} />
                            {isDeleting ? "删除中…" : "删除"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>
      )}
    </>
  );
}
