import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createFileRepository,
  type FileRepository
} from "@/lib/server/repository";

async function createTestArticle(repository: FileRepository) {
  return repository.createArticle({
    title: "Test article",
    summary: "Test summary",
    contentHtml: "<p>Test body</p>"
  });
}

describe("本地数据仓库", () => {
  it("首次读取会建立演示组织和基础数据", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const dataFile = join(directory, "app.json");
    const repository = createFileRepository(dataFile);

    const snapshot = await repository.getSnapshot();

    expect(snapshot.organizations[0]?.name).toBe("长春筑家装饰设计");
    expect(snapshot.platformAccounts.length).toBeGreaterThanOrEqual(5);
    expect(JSON.parse(await readFile(dataFile, "utf8"))).toMatchObject({
      schemaVersion: 1
    });
  });

  it("创建分发任务时为每个账号生成独立目标", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const repository = createFileRepository(join(directory, "app.json"));
    const snapshot = await repository.getSnapshot();
    const article = await createTestArticle(repository);
    const accountIds = snapshot.platformAccounts
      .filter((account) => account.status === "connected")
      .slice(0, 3)
      .map((account) => account.id);

    const job = await repository.createDistributionJob({
      articleId: article.id,
      accountIds
    });

    expect(job.targets).toHaveLength(3);
    expect(job.targets.every((target) => target.status === "queued")).toBe(true);
    expect(
      job.targets.every((target) => Boolean(target.assistantRequestedAt))
    ).toBe(true);
  });

  it("更新任务目标时同步任务整体状态并写入审计日志", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const repository = createFileRepository(join(directory, "app.json"));
    const snapshot = await repository.getSnapshot();
    const account = snapshot.platformAccounts.find(
      (item) => item.status === "connected"
    );
    const job = await repository.createDistributionJob({
      articleId: (await createTestArticle(repository)).id,
      accountIds: [account!.id]
    });

    const updated = await repository.updateJobTarget(job.id, job.targets[0].id, {
      status: "waiting_review",
      draftUrl: "https://example.com/editor/draft-1"
    });
    const finalSnapshot = await repository.getSnapshot();

    expect(updated.status).toBe("waiting_review");
    expect(updated.targets[0].draftUrl).toContain("draft-1");
    expect(
      finalSnapshot.auditLogs.some((log) => log.action === "job.target.updated")
    ).toBe(true);
  });

  it("部分平台已发布而其他平台仍排队时任务标记为部分完成", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const repository = createFileRepository(join(directory, "app.json"));
    const snapshot = await repository.getSnapshot();
    const accountIds = snapshot.platformAccounts
      .filter((item) => item.status === "connected")
      .slice(0, 2)
      .map((item) => item.id);
    const job = await repository.createDistributionJob({
      articleId: (await createTestArticle(repository)).id,
      accountIds
    });

    const updated = await repository.updateJobTarget(
      job.id,
      job.targets[0].id,
      {
        status: "published",
        publishedUrl: "https://example.com/published/one"
      }
    );

    expect(updated.status).toBe("partial");
  });

  it("删除未发布的分发任务会移除任务记录并将文章恢复为待分发", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const repository = createFileRepository(join(directory, "app.json"));
    const snapshot = await repository.getSnapshot();
    const account = snapshot.platformAccounts.find(
      (item) => item.status === "connected"
    );
    const article = await createTestArticle(repository);
    const job = await repository.createDistributionJob({
      articleId: article.id,
      accountIds: [account!.id]
    });

    const deleted = await repository.deleteDistributionJob(job.id);
    const finalSnapshot = await repository.getSnapshot();

    expect(deleted.id).toBe(job.id);
    expect(finalSnapshot.distributionJobs.some((item) => item.id === job.id)).toBe(false);
    expect(
      finalSnapshot.articles.find((item) => item.id === article.id)?.status
    ).toBe("ready");
    expect(finalSnapshot.auditLogs[0]?.action).toBe("job.deleted");
  });

  it("拒绝删除正在由本地助手填写的分发任务", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const repository = createFileRepository(join(directory, "app.json"));
    const snapshot = await repository.getSnapshot();
    const account = snapshot.platformAccounts.find(
      (item) => item.status === "connected"
    );
    const job = await repository.createDistributionJob({
      articleId: (await createTestArticle(repository)).id,
      accountIds: [account!.id]
    });

    await repository.claimQueuedJobTarget(job.id, job.targets[0].id);

    await expect(repository.deleteDistributionJob(job.id)).rejects.toThrow(
      "正在由本地发布助手填写"
    );
  });

  it("本地助手只能领取一次仍在排队的分发目标", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const repository = createFileRepository(join(directory, "app.json"));
    const snapshot = await repository.getSnapshot();
    const account = snapshot.platformAccounts.find(
      (item) => item.status === "connected"
    );
    const job = await repository.createDistributionJob({
      articleId: (await createTestArticle(repository)).id,
      accountIds: [account!.id]
    });

    const claimed = await repository.claimQueuedJobTarget(
      job.id,
      job.targets[0].id
    );
    const secondClaim = await repository.claimQueuedJobTarget(
      job.id,
      job.targets[0].id
    );

    expect(claimed?.targets[0].status).toBe("filling");
    expect(secondClaim).toBeNull();
  });

  it("可删除未关联分发任务的平台账号，并保留删除审计记录", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const repository = createFileRepository(join(directory, "app.json"));
    const account = await repository.createPlatformAccount({
      platform: "website",
      displayName: "Unused website",
      subjectName: "Example company"
    });

    await repository.deletePlatformAccount(account.id);
    const snapshot = await repository.getSnapshot();

    expect(snapshot.platformAccounts.some((item) => item.id === account.id)).toBe(false);
    expect(snapshot.auditLogs[0]?.action).toBe("account.deleted");
  });

  it("拒绝删除已关联分发任务的平台账号", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const repository = createFileRepository(join(directory, "app.json"));
    const snapshot = await repository.getSnapshot();
    const account = snapshot.platformAccounts.find(
      (item) => item.status === "connected"
    );
    const job = await repository.createDistributionJob({
      articleId: (await createTestArticle(repository)).id,
      accountIds: [account!.id]
    });

    expect(job.targets).toHaveLength(1);
    await expect(repository.deletePlatformAccount(account!.id)).rejects.toThrow(
      "已关联分发任务"
    );
  });
});
