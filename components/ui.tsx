import type {
  AccountStatus,
  ArticleStatus,
  JobStatus,
  JobTargetStatus,
  PlatformId
} from "@/lib/domain/types";
import { platformMap } from "@/lib/domain/platforms";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
    </div>
  );
}

export function PlatformBadge({
  platform,
  showName = true
}: {
  platform: PlatformId;
  showName?: boolean;
}) {
  const item = platformMap[platform];
  return (
    <span className="platform-badge">
      <i style={{ background: item.color }}>{item.shortName}</i>
      {showName ? <span>{item.name}</span> : null}
    </span>
  );
}

const labels: Record<
  AccountStatus | ArticleStatus | JobStatus | JobTargetStatus,
  string
> = {
  connected: "已连接",
  expired: "需重新登录",
  disabled: "已停用",
  draft: "草稿",
  ready: "待分发",
  distributing: "分发中",
  queued: "排队中",
  filling: "正在填写",
  login_required: "需要登录",
  draft_saved: "草稿已保存",
  waiting_review: "待人工检查",
  published: "已发布",
  partial: "部分完成",
  failed: "失败",
  cancelled: "已取消"
};

export function StatusBadge({
  status
}: {
  status: AccountStatus | ArticleStatus | JobStatus | JobTargetStatus;
}) {
  return (
    <span className={`status-badge status-${status}`}>{labels[status]}</span>
  );
}

export function formatDate(value: string | null): string {
  if (!value) return "尚未检测";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(new Date(value));
}
