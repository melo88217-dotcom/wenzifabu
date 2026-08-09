"use client";

import {
  Check,
  ExternalLink,
  RefreshCw,
  Send,
  Trash2,
  TriangleAlert
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type {
  Article,
  DistributionJob,
  JobTarget,
  PlatformAccount,
  UpdateJobTargetInput
} from "@/lib/domain/types";
import {
  formatDate,
  PlatformBadge,
  StatusBadge
} from "@/components/ui";

export function TaskBoard({
  initialJobs,
  articles,
  accounts
}: {
  initialJobs: DistributionJob[];
  articles: Article[];
  accounts: PlatformAccount[];
}) {
  const router = useRouter();
  const [jobs, setJobs] = useState(initialJobs);
  const [busyTarget, setBusyTarget] = useState("");
  const [busyJob, setBusyJob] = useState("");
  const [message, setMessage] = useState("");

  const articleMap = new Map(articles.map((article) => [article.id, article]));
  const accountMap = new Map(accounts.map((account) => [account.id, account]));

  async function patchTarget(
    job: DistributionJob,
    target: JobTarget,
    input: UpdateJobTargetInput
  ): Promise<DistributionJob> {
    const response = await fetch(
      `/api/jobs/${job.id}/targets/${target.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      }
    );
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "任务更新失败");
    setJobs((current) =>
      current.map((item) => (item.id === job.id ? result.job : item))
    );
    router.refresh();
    return result.job;
  }

  async function requeueForAssistant(job: DistributionJob, target: JobTarget) {
    setBusyTarget(target.id);
    setMessage("");
    try {
      await patchTarget(job, target, {
        status: "queued",
        errorMessage: "",
        assistantRequestedAt: new Date().toISOString()
      });
      setMessage("任务已重新加入队列，运行中的本地发布助手会接手处理。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "任务重新入队失败");
    } finally {
      setBusyTarget("");
    }
  }

  async function confirmPublished(job: DistributionJob, target: JobTarget) {
    const url = window.prompt(
      "请在平台人工发布后，粘贴公开文章地址",
      `https://example.com/published/${target.id}`
    );
    if (!url) return;
    setBusyTarget(target.id);
    try {
      await patchTarget(job, target, {
        status: "published",
        publishedUrl: url
      });
      setMessage("已记录人工发布结果和公开文章地址。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "状态更新失败");
    } finally {
      setBusyTarget("");
    }
  }

  async function deleteJob(job: DistributionJob, articleTitle: string) {
    const confirmed = window.confirm(
      `确定删除“${articleTitle}”的分发任务吗？这会删除 ${job.targets.length} 个平台进度记录。已发布的外部文章不会被删除，此操作不能恢复。`
    );
    if (!confirmed) return;

    setBusyJob(job.id);
    setMessage("");
    try {
      const response = await fetch(`/api/jobs/${job.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "删除任务失败");
      }
      setJobs((current) => current.filter((item) => item.id !== job.id));
      router.refresh();
      setMessage(`已删除“${articleTitle}”的分发任务。`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "删除任务失败");
    } finally {
      setBusyJob("");
    }
  }

  return (
    <>
      {message ? (
        <div className="message message-success" style={{ marginBottom: 16 }}>
          {message}
        </div>
      ) : null}

      {jobs.length === 0 ? (
        <article className="card empty-state">
          <div>
            <strong>还没有分发任务</strong>
            请先从文章中心选择文章和平台账号。
          </div>
        </article>
      ) : (
        jobs.map((job) => {
          const article = articleMap.get(job.articleId);
          const articleTitle = article?.title ?? "已归档文章";
          const isAssistantFilling = job.targets.some(
            (target) => target.status === "filling"
          );
          const completed = job.targets.filter(
            (target) => target.status === "published"
          ).length;
          const waiting = job.targets.filter((target) =>
            ["waiting_review", "draft_saved"].includes(target.status)
          ).length;
          const progress = Math.round(
            (job.targets.filter((target) =>
              ["waiting_review", "draft_saved", "published"].includes(
                target.status
              )
            ).length /
              job.targets.length) *
              100
          );

          return (
            <article className="card job-card" key={job.id}>
              <div className="job-summary">
                <div>
                  <div className="job-title-row">
                    <h3>{articleTitle}</h3>
                    <button
                      className="button button-danger button-small"
                      type="button"
                      disabled={busyJob === job.id || isAssistantFilling}
                      title={
                        isAssistantFilling
                          ? "本地发布助手正在填写，处理结束后才能删除"
                          : undefined
                      }
                      onClick={() => deleteJob(job, articleTitle)}
                    >
                      <Trash2 size={13} />
                      {busyJob === job.id ? "删除中…" : "删除任务"}
                    </button>
                  </div>
                  <p>
                    任务 {job.id.slice(0, 8)} · 创建于{" "}
                    {formatDate(job.createdAt)}
                  </p>
                </div>
                <div className="job-stat">
                  <strong>{job.targets.length}</strong>
                  <span>平台目标</span>
                </div>
                <div className="job-stat">
                  <strong>{waiting}</strong>
                  <span>待人工检查</span>
                </div>
                <div className="job-stat">
                  <StatusBadge status={job.status} />
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <div className="progress-bar">
                    <i style={{ width: `${progress}%` }} />
                  </div>
                </div>
              </div>

              {job.targets.map((target) => {
                const account = accountMap.get(target.accountId);
                return (
                  <div className="target-row" key={target.id}>
                    <div className="row-copy">
                      <PlatformBadge platform={target.platform} />
                      <span>
                        {account?.displayName ?? "账号已停用"} ·{" "}
                        {formatDate(target.updatedAt)}
                      </span>
                    </div>
                    <div>
                      <StatusBadge status={target.status} />
                      {target.compatibilityIssues.length > 0 ? (
                        <span
                          className="save-line"
                          style={{ marginTop: 6 }}
                          title={target.compatibilityIssues
                            .map((issue) => issue.message)
                            .join("；")}
                        >
                          <TriangleAlert size={12} />
                          {target.compatibilityIssues.length} 个兼容性提醒
                        </span>
                      ) : null}
                    </div>
                    <div className="target-actions">
                      {["failed", "login_required"].includes(target.status) ? (
                        <button
                          className="button button-secondary button-small"
                          type="button"
                          disabled={busyTarget === target.id}
                          onClick={() => requeueForAssistant(job, target)}
                        >
                          {target.status === "failed" ? <RefreshCw size={13} /> : <Send size={13} />}
                          {busyTarget === target.id ? "处理中…" : "重新交给本地助手"}
                        </button>
                      ) : null}
                      {target.status === "queued" ? (
                        <span className="save-line">
                          <Send size={13} /> 等待本地发布助手
                        </span>
                      ) : null}
                      {target.draftUrl ? (
                        <a
                          className="button button-secondary button-small"
                          href={target.draftUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink size={13} />
                          打开编辑页
                        </a>
                      ) : null}
                      {["waiting_review", "draft_saved"].includes(
                        target.status
                      ) ? (
                        <button
                          className="button button-primary button-small"
                          type="button"
                          disabled={busyTarget === target.id}
                          onClick={() => confirmPublished(job, target)}
                        >
                          <Check size={13} />
                          确认已人工发布
                        </button>
                      ) : null}
                      {target.publishedUrl ? (
                        <a
                          className="text-link"
                          href={target.publishedUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          查看公开页
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              })}

              <div
                className="save-line"
                style={{ padding: "13px 20px", justifyContent: "flex-end" }}
              >
                <Check size={13} /> 已完成 {completed}/{job.targets.length}{" "}
                个人工发布确认
              </div>
            </article>
          );
        })
      )}
    </>
  );
}
