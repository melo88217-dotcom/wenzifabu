export const platformIds = [
  "website",
  "toutiao",
  "baijiahao",
  "sohu",
  "zhihu",
  "wechat",
  "zhuxiaobang"
] as const;

export const articleStatuses = [
  "draft",
  "ready",
  "distributing",
  "published"
] as const;
export const accountStatuses = ["connected", "expired", "disabled"] as const;
export const jobStatuses = [
  "queued",
  "filling",
  "waiting_review",
  "published",
  "partial",
  "failed",
  "cancelled"
] as const;
export const jobTargetStatuses = [
  "queued",
  "filling",
  "login_required",
  "draft_saved",
  "waiting_review",
  "published",
  "failed",
  "cancelled"
] as const;

export type PlatformId = (typeof platformIds)[number];

export type Role = "admin" | "editor" | "publisher";
export type ArticleStatus = (typeof articleStatuses)[number];
export type AccountStatus = (typeof accountStatuses)[number];
export type JobStatus = (typeof jobStatuses)[number];
export type JobTargetStatus = (typeof jobTargetStatuses)[number];

export interface Organization {
  id: string;
  name: string;
  city: string;
  website: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  role: Role;
  organizationId: string;
}

export interface Article {
  id: string;
  organizationId: string;
  title: string;
  summary: string;
  contentHtml: string;
  coverUrl: string;
  author: string;
  sourceUrl: string;
  tags: string[];
  category: string;
  status: ArticleStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleVersion {
  id: string;
  articleId: string;
  version: number;
  snapshot: Pick<
    Article,
    | "title"
    | "summary"
    | "contentHtml"
    | "coverUrl"
    | "author"
    | "sourceUrl"
    | "tags"
    | "category"
  >;
  createdAt: string;
}

export interface PlatformAccount {
  id: string;
  organizationId: string;
  platform: PlatformId;
  displayName: string;
  subjectName: string;
  note: string;
  /** Public profile or public corporate website. It is never used for login. */
  publicUrl: string;
  /** The publisher console the operator opens and logs in to locally. */
  publisherUrl: string;
  status: AccountStatus;
  permissions: string[];
  lastCheckedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CompatibilityIssue {
  code: string;
  field:
    | "title"
    | "summary"
    | "contentHtml"
    | "coverUrl"
    | "category"
    | "tags";
  severity: "warning" | "error";
  message: string;
}

export interface JobTarget {
  id: string;
  jobId: string;
  accountId: string;
  platform: PlatformId;
  status: JobTargetStatus;
  compatibilityIssues: CompatibilityIssue[];
  draftUrl: string;
  publishedUrl: string;
  errorMessage: string;
  screenshotPath: string;
  assistantRequestedAt: string | null;
  updatedAt: string;
}

export interface DistributionJob {
  id: string;
  organizationId: string;
  articleId: string;
  status: JobStatus;
  targets: JobTarget[];
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  organizationId: string;
  actorId: string;
  action: string;
  entityType: "article" | "account" | "job" | "job_target" | "system";
  entityId: string;
  detail: string;
  createdAt: string;
}

export interface AppData {
  schemaVersion: 1;
  organizations: Organization[];
  users: User[];
  articles: Article[];
  articleVersions: ArticleVersion[];
  platformAccounts: PlatformAccount[];
  distributionJobs: DistributionJob[];
  auditLogs: AuditLog[];
}

export interface CreateArticleInput {
  title: string;
  summary: string;
  contentHtml: string;
  coverUrl?: string;
  author?: string;
  sourceUrl?: string;
  tags?: string[];
  category?: string;
}

export interface CreatePlatformAccountInput {
  platform: PlatformId;
  displayName: string;
  subjectName: string;
  note?: string;
  publicUrl?: string;
  publisherUrl?: string;
}

export interface CreateDistributionJobInput {
  articleId: string;
  accountIds: string[];
}

export interface UpdateJobTargetInput {
  status: JobTargetStatus;
  draftUrl?: string;
  publishedUrl?: string;
  errorMessage?: string;
  screenshotPath?: string;
  assistantRequestedAt?: string | null;
}
