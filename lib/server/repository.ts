import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import { validateArticleForPlatform } from "@/lib/domain/compatibility";
import { sanitizeRichText } from "@/lib/domain/sanitize";
import { platformMap } from "@/lib/domain/platforms";
import type {
  AppData,
  Article,
  CreateArticleInput,
  CreateDistributionJobInput,
  CreatePlatformAccountInput,
  DistributionJob,
  JobStatus,
  PlatformAccount,
  UpdateJobTargetInput
} from "@/lib/domain/types";
import { createSeedData } from "./seed";

const demoOrganizationId = "org-demo";
const demoUserId = "user-demo";

function now(): string {
  return new Date().toISOString();
}

function deriveJobStatus(job: DistributionJob): JobStatus {
  const statuses = job.targets.map((target) => target.status);

  if (statuses.every((status) => status === "published")) return "published";
  if (statuses.every((status) => status === "cancelled")) return "cancelled";
  if (statuses.some((status) => status === "published")) return "partial";
  if (statuses.some((status) => status === "filling")) return "filling";
  if (
    statuses.some((status) =>
      ["waiting_review", "draft_saved"].includes(status)
    )
  ) {
    return "waiting_review";
  }
  if (
    statuses.some((status) => status === "failed") &&
    statuses.some((status) => status !== "failed")
  ) {
    return "partial";
  }
  if (statuses.every((status) => status === "failed")) return "failed";
  return "queued";
}

export interface FileRepository {
  getSnapshot(): Promise<AppData>;
  createArticle(input: CreateArticleInput): Promise<Article>;
  updateArticle(
    articleId: string,
    input: Partial<CreateArticleInput> & { status?: Article["status"] }
  ): Promise<Article>;
  deleteArticle(articleId: string): Promise<Article>;
  createPlatformAccount(
    input: CreatePlatformAccountInput
  ): Promise<PlatformAccount>;
  updatePlatformAccount(
    accountId: string,
    input: Partial<
      Pick<
        PlatformAccount,
        | "displayName"
        | "subjectName"
        | "note"
        | "publicUrl"
        | "publisherUrl"
        | "status"
        | "permissions"
      >
    >
  ): Promise<PlatformAccount>;
  deletePlatformAccount(accountId: string): Promise<PlatformAccount>;
  createDistributionJob(
    input: CreateDistributionJobInput
  ): Promise<DistributionJob>;
  deleteDistributionJob(jobId: string): Promise<DistributionJob>;
  claimQueuedJobTarget(
    jobId: string,
    targetId: string
  ): Promise<DistributionJob | null>;
  updateJobTarget(
    jobId: string,
    targetId: string,
    input: UpdateJobTargetInput
  ): Promise<DistributionJob>;
}

export function createFileRepository(filePath: string): FileRepository {
  let mutationQueue: Promise<void> = Promise.resolve();

  async function persist(data: AppData): Promise<void> {
    await mkdir(dirname(filePath), { recursive: true });
    const temporaryFile = `${filePath}.${randomUUID()}.tmp`;
    await writeFile(
      temporaryFile,
      `${JSON.stringify(data, null, 2)}\n`,
      "utf8"
    );
    await rename(temporaryFile, filePath);
  }

  async function read(): Promise<AppData> {
    try {
      const raw = await readFile(filePath, "utf8");
      const data = JSON.parse(raw) as AppData;
      if (data.schemaVersion !== 1) {
        throw new Error(`不支持的数据版本：${data.schemaVersion}`);
      }
      for (const job of data.distributionJobs) {
        job.status = deriveJobStatus(job);
        for (const target of job.targets) {
          target.assistantRequestedAt ??= null;
        }
      }
      for (const article of data.articles) {
        article.contentHtml = sanitizeRichText(article.contentHtml);
      }
      for (const account of data.platformAccounts) {
        account.publicUrl ??= "";
        account.publisherUrl ??=
          platformMap[account.platform].defaultPublisherUrl;
      }
      return data;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      const seeded = createSeedData();
      await persist(seeded);
      return seeded;
    }
  }

  function mutate<T>(operation: (data: AppData) => T): Promise<T> {
    let resolveResult: (value: T | PromiseLike<T>) => void;
    let rejectResult: (reason?: unknown) => void;
    const result = new Promise<T>((resolve, reject) => {
      resolveResult = resolve;
      rejectResult = reject;
    });

    mutationQueue = mutationQueue
      .then(async () => {
        const data = await read();
        const value = operation(data);
        await persist(data);
        resolveResult(structuredClone(value));
      })
      .catch((error) => {
        rejectResult(error);
      });

    return result;
  }

  function audit(
    data: AppData,
    action: string,
    entityType: AppData["auditLogs"][number]["entityType"],
    entityId: string,
    detail: string
  ): void {
    data.auditLogs.unshift({
      id: randomUUID(),
      organizationId: demoOrganizationId,
      actorId: demoUserId,
      action,
      entityType,
      entityId,
      detail,
      createdAt: now()
    });
  }

  return {
    async getSnapshot() {
      return structuredClone(await read());
    },

    createArticle(input) {
      return mutate((data) => {
        const timestamp = now();
        const article: Article = {
          id: randomUUID(),
          organizationId: demoOrganizationId,
          title: input.title,
          summary: input.summary,
          contentHtml: sanitizeRichText(input.contentHtml),
          coverUrl: input.coverUrl ?? "",
          author: input.author ?? "",
          sourceUrl: input.sourceUrl ?? "",
          tags: input.tags ?? [],
          category: input.category ?? "",
          status: "draft",
          version: 1,
          createdAt: timestamp,
          updatedAt: timestamp
        };
        data.articles.unshift(article);
        data.articleVersions.unshift({
          id: randomUUID(),
          articleId: article.id,
          version: 1,
          snapshot: {
            title: article.title,
            summary: article.summary,
            contentHtml: article.contentHtml,
            coverUrl: article.coverUrl,
            author: article.author,
            sourceUrl: article.sourceUrl,
            tags: article.tags,
            category: article.category
          },
          createdAt: timestamp
        });
        audit(
          data,
          "article.created",
          "article",
          article.id,
          `创建文章《${article.title}》`
        );
        return article;
      });
    },

    updateArticle(articleId, input) {
      return mutate((data) => {
        const article = data.articles.find((item) => item.id === articleId);
        if (!article) throw new Error("文章不存在");

        const safeInput = {
          ...input,
          ...(input.contentHtml
            ? { contentHtml: sanitizeRichText(input.contentHtml) }
            : {})
        };
        Object.assign(article, safeInput, {
          version: article.version + 1,
          updatedAt: now()
        });
        data.articleVersions.unshift({
          id: randomUUID(),
          articleId,
          version: article.version,
          snapshot: {
            title: article.title,
            summary: article.summary,
            contentHtml: article.contentHtml,
            coverUrl: article.coverUrl,
            author: article.author,
            sourceUrl: article.sourceUrl,
            tags: article.tags,
            category: article.category
          },
          createdAt: article.updatedAt
        });
        audit(
          data,
          "article.updated",
          "article",
          article.id,
          `保存文章第 ${article.version} 版`
        );
        return article;
      });
    },

    deleteArticle(articleId) {
      return mutate((data) => {
        const articleIndex = data.articles.findIndex(
          (item) => item.id === articleId
        );
        if (articleIndex === -1) throw new Error("文章不存在");

        const relatedJobs = data.distributionJobs.filter(
          (item) => item.articleId === articleId
        );
        if (
          relatedJobs.some((job) =>
            job.targets.some((target) => target.status === "filling")
          )
        ) {
          throw new Error("该文章正在由本地发布助手处理，暂时不能删除");
        }

        const [article] = data.articles.splice(articleIndex, 1);
        data.articleVersions = data.articleVersions.filter(
          (item) => item.articleId !== articleId
        );
        data.distributionJobs = data.distributionJobs.filter(
          (item) => item.articleId !== articleId
        );
        audit(
          data,
          "article.deleted",
          "article",
          article.id,
          `删除文章 ${article.title}，同时清理 ${relatedJobs.length} 个分发任务`
        );
        return article;
      });
    },

    createPlatformAccount(input) {
      return mutate((data) => {
        const timestamp = now();
        const account: PlatformAccount = {
          id: randomUUID(),
          organizationId: demoOrganizationId,
          platform: input.platform,
          displayName: input.displayName,
          subjectName: input.subjectName,
          note: input.note ?? "",
          publicUrl: input.publicUrl ?? "",
          publisherUrl:
            input.publisherUrl ?? platformMap[input.platform].defaultPublisherUrl,
          status: "expired",
          permissions: [],
          lastCheckedAt: null,
          createdAt: timestamp,
          updatedAt: timestamp
        };
        data.platformAccounts.unshift(account);
        audit(
          data,
          "account.created",
          "account",
          account.id,
          `登记平台账号 ${account.displayName}，未保存密码`
        );
        return account;
      });
    },

    updatePlatformAccount(accountId, input) {
      return mutate((data) => {
        const account = data.platformAccounts.find(
          (item) => item.id === accountId
        );
        if (!account) throw new Error("平台账号不存在");
        Object.assign(account, input, {
          lastCheckedAt:
            input.status === "connected" ? now() : account.lastCheckedAt,
          updatedAt: now()
        });
        audit(
          data,
          "account.updated",
          "account",
          account.id,
          `更新账号状态为 ${account.status}`
        );
        return account;
      });
    },

    deletePlatformAccount(accountId) {
      return mutate((data) => {
        const accountIndex = data.platformAccounts.findIndex(
          (item) => item.id === accountId
        );
        if (accountIndex === -1) throw new Error("平台账号不存在");

        const usedByJob = data.distributionJobs.some((job) =>
          job.targets.some((target) => target.accountId === accountId)
        );
        if (usedByJob) {
          throw new Error("该账号已关联分发任务，不能删除；请保留历史记录或先处理关联任务");
        }

        const [account] = data.platformAccounts.splice(accountIndex, 1);
        audit(
          data,
          "account.deleted",
          "account",
          account.id,
          `删除平台账号 ${account.displayName}`
        );
        return account;
      });
    },

    createDistributionJob(input) {
      return mutate((data) => {
        const article = data.articles.find(
          (item) => item.id === input.articleId
        );
        if (!article) throw new Error("文章不存在");

        const uniqueAccountIds = [...new Set(input.accountIds)];
        const accountsById = new Map(
          data.platformAccounts.map((account) => [account.id, account])
        );
        const accounts = uniqueAccountIds.map((accountId) => {
          const account = accountsById.get(accountId);
          if (!account) throw new Error(`平台账号不存在：${accountId}`);
          if (account.status !== "connected") {
            throw new Error(`账号“${account.displayName}”当前不可用`);
          }
          return account;
        });

        const timestamp = now();
        const jobId = randomUUID();
        const job: DistributionJob = {
          id: jobId,
          organizationId: demoOrganizationId,
          articleId: article.id,
          status: "queued",
          targets: accounts.map((account) => ({
            id: randomUUID(),
            jobId,
            accountId: account.id,
            platform: account.platform,
            status: "queued",
            compatibilityIssues: validateArticleForPlatform(
              article,
              account.platform
            ),
            draftUrl: "",
            publishedUrl: "",
            errorMessage: "",
            screenshotPath: "",
            assistantRequestedAt: timestamp,
            updatedAt: timestamp
          })),
          createdAt: timestamp,
          updatedAt: timestamp
        };

        data.distributionJobs.unshift(job);
        article.status = "distributing";
        article.updatedAt = timestamp;
        audit(
          data,
          "job.created",
          "job",
          job.id,
          `为文章《${article.title}》创建 ${job.targets.length} 个分发目标`
        );
        return job;
      });
    },

    deleteDistributionJob(jobId) {
      return mutate((data) => {
        const jobIndex = data.distributionJobs.findIndex(
          (item) => item.id === jobId
        );
        if (jobIndex === -1) throw new Error("分发任务不存在");

        const job = data.distributionJobs[jobIndex];
        if (job.targets.some((target) => target.status === "filling")) {
          throw new Error(
            "该任务正在由本地发布助手填写，暂时不能删除；请等待处理结束后再试"
          );
        }

        const [deletedJob] = data.distributionJobs.splice(jobIndex, 1);
        const article = data.articles.find(
          (item) => item.id === deletedJob.articleId
        );
        if (article) {
          const relatedJobs = data.distributionJobs.filter(
            (item) => item.articleId === article.id
          );
          const hasPublishedTarget = relatedJobs.some((item) =>
            item.targets.some((target) => target.status === "published")
          );

          if (hasPublishedTarget || deletedJob.targets.some((target) => target.status === "published")) {
            article.status = "published";
          } else if (relatedJobs.length === 0) {
            article.status = "ready";
          }
          article.updatedAt = now();
        }

        audit(
          data,
          "job.deleted",
          "job",
          deletedJob.id,
          `删除分发任务及 ${deletedJob.targets.length} 个平台目标`
        );
        return deletedJob;
      });
    },

    claimQueuedJobTarget(jobId, targetId) {
      return mutate((data) => {
        const job = data.distributionJobs.find((item) => item.id === jobId);
        if (!job) throw new Error("分发任务不存在");
        const target = job.targets.find((item) => item.id === targetId);
        if (!target) throw new Error("分发目标不存在");
        if (target.status !== "queued" || !target.assistantRequestedAt) {
          return null;
        }

        target.status = "filling";
        target.assistantRequestedAt = null;
        target.updatedAt = now();
        job.status = deriveJobStatus(job);
        job.updatedAt = target.updatedAt;
        audit(
          data,
          "job.target.claimed",
          "job_target",
          target.id,
          "本地发布助手已领取排队中的分发目标"
        );
        return job;
      });
    },

    updateJobTarget(jobId, targetId, input) {
      return mutate((data) => {
        const job = data.distributionJobs.find((item) => item.id === jobId);
        if (!job) throw new Error("分发任务不存在");
        const target = job.targets.find((item) => item.id === targetId);
        if (!target) throw new Error("分发目标不存在");

        Object.assign(target, input, { updatedAt: now() });
        job.status = deriveJobStatus(job);
        job.updatedAt = target.updatedAt;

        const article = data.articles.find(
          (item) => item.id === job.articleId
        );
        if (article && job.status === "published") {
          article.status = "published";
          article.updatedAt = job.updatedAt;
        }

        audit(
          data,
          "job.target.updated",
          "job_target",
          target.id,
          `目标状态更新为 ${target.status}`
        );
        return job;
      });
    }
  };
}
