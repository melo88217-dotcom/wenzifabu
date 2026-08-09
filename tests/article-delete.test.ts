import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createFileRepository } from "@/lib/server/repository";

describe("article deletion", () => {
  it("removes the article, its versions, and related local distribution jobs", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const repository = createFileRepository(join(directory, "app.json"));
    const initial = await repository.getSnapshot();
    const article = await repository.createArticle({
      title: "Disposable article",
      summary: "Article prepared for deletion",
      contentHtml: "<p>Disposable</p>"
    });
    const account = initial.platformAccounts.find(
      (item) => item.status === "connected"
    );
    const job = await repository.createDistributionJob({
      articleId: article.id,
      accountIds: [account!.id]
    });

    await repository.deleteArticle(article.id);
    const snapshot = await repository.getSnapshot();

    expect(snapshot.articles.some((item) => item.id === article.id)).toBe(false);
    expect(
      snapshot.articleVersions.some((item) => item.articleId === article.id)
    ).toBe(false);
    expect(snapshot.distributionJobs.some((item) => item.id === job.id)).toBe(false);
    expect(snapshot.auditLogs[0]?.action).toBe("article.deleted");
  });

  it("does not delete an article while a local assistant is filling it", async () => {
    const directory = await mkdtemp(join(tmpdir(), "zhuwen-matrix-"));
    const repository = createFileRepository(join(directory, "app.json"));
    const initial = await repository.getSnapshot();
    const article = await repository.createArticle({
      title: "Active article",
      summary: "Article in progress",
      contentHtml: "<p>Active</p>"
    });
    const account = initial.platformAccounts.find(
      (item) => item.status === "connected"
    );
    const job = await repository.createDistributionJob({
      articleId: article.id,
      accountIds: [account!.id]
    });
    await repository.claimQueuedJobTarget(job.id, job.targets[0].id);

    await expect(repository.deleteArticle(article.id)).rejects.toThrow(
      "正在由本地发布助手处理"
    );
  });
});
