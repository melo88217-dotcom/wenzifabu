import { NextResponse } from "next/server";
import { repository } from "@/lib/server/repository-instance";
import { verifyLocalAssistantToken } from "@/lib/server/local-assistant";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!verifyLocalAssistantToken(request)) {
    return NextResponse.json({ error: "本地助手令牌无效" }, { status: 401 });
  }

  const data = await repository.getSnapshot();
  const articlesById = new Map(data.articles.map((article) => [article.id, article]));
  const accountsById = new Map(
    data.platformAccounts.map((account) => [account.id, account])
  );
  const tasks = data.distributionJobs.flatMap((job) => {
    const article = articlesById.get(job.articleId);
    if (!article) return [];
    return job.targets
      .filter(
        (target) =>
          target.status === "queued" && Boolean(target.assistantRequestedAt)
      )
      .map((target) => {
        const account = accountsById.get(target.accountId);
        if (!account) return null;
        return {
          jobId: job.id,
          targetId: target.id,
          platform: target.platform,
          account: {
            id: account.id,
            displayName: account.displayName,
            publisherUrl: account.publisherUrl
          },
          article: {
            title: article.title,
            summary: article.summary,
            contentHtml: article.contentHtml,
            coverUrl: article.coverUrl
          }
        };
      })
      .filter(Boolean);
  });

  return NextResponse.json({ tasks });
}
