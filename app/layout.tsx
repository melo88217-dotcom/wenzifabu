import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
import { repository } from "@/lib/server/repository-instance";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "润美居空间设计",
    template: "%s｜润美居空间设计"
  },
  description: "家装行业矩阵图文发布与人工确认平台"
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const data = await repository.getSnapshot();
  const pendingTaskCount = data.distributionJobs.flatMap((job) =>
    job.targets.filter((target) =>
      ["queued", "filling", "waiting_review", "draft_saved"].includes(
        target.status
      )
    )
  ).length;

  return (
    <html lang="zh-CN">
      <body>
        <AppShell pendingTaskCount={pendingTaskCount}>{children}</AppShell>
      </body>
    </html>
  );
}
