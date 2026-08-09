import type {
  Article,
  AppData,
  DistributionJob,
  PlatformAccount
} from "@/lib/domain/types";

const now = "2026-07-24T09:30:00.000Z";
const organizationId = "org-demo";

export function createSeedData(): AppData {
  const articles: Article[] = [];
  const platformAccounts: PlatformAccount[] = [
    ["account-website", "website", "润美居官网内容中心", "connected"],
    ["account-toutiao", "toutiao", "润美居空间设计", "connected"],
    ["account-baijia", "baijiahao", "润美居设计研究所", "connected"],
    ["account-sohu", "sohu", "润美居空间设计", "connected"],
    ["account-zhihu", "zhihu", "润美居空间设计", "connected"],
    ["account-wechat", "wechat", "润美居服务号", "expired"],
    ["account-zxb", "zhuxiaobang", "润美居空间设计", "connected"]
  ].map(([id, platform, displayName, status]) => ({
    id,
    organizationId,
    platform: platform as PlatformAccount["platform"],
    displayName,
    subjectName: "润美居空间设计有限公司",
    note: status === "expired" ? "需要管理员重新扫码" : "公司运营账号",
    status: status as PlatformAccount["status"],
    permissions: ["article:create", "draft:write"],
    lastCheckedAt:
      status === "expired" ? "2026-07-20T01:00:00.000Z" : now,
    publicUrl: "",
    publisherUrl: "",
    createdAt: "2026-07-10T01:00:00.000Z",
    updatedAt: now
  }));
  const distributionJobs: DistributionJob[] = [];

  return {
    schemaVersion: 1,
    organizations: [
      {
        id: organizationId,
        name: "长春筑家装饰设计",
        city: "长春",
        website: "",
        createdAt: "2026-07-01T00:00:00.000Z"
      }
    ],
    users: [
      {
        id: "user-demo",
        name: "韩经理",
        role: "admin",
        organizationId
      }
    ],
    articles,
    articleVersions: [],
    platformAccounts,
    distributionJobs,
    auditLogs: [
      {
        id: "audit-demo-001",
        organizationId,
        actorId: "user-demo",
        action: "system.seeded",
        entityType: "system",
        entityId: organizationId,
        detail: "初始化本地组织与平台账号数据",
        createdAt: now
      }
    ]
  };
}
