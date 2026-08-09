import type {
  Article,
  CompatibilityIssue,
  PlatformId
} from "./types";

interface PlatformRule {
  maxTitleLength: number;
  maxSummaryLength: number;
  requiresCover: boolean;
  requiresCategory: boolean;
  requiresTags: boolean;
  maxImages: number;
}

const rules: Record<PlatformId, PlatformRule> = {
  website: {
    maxTitleLength: 120,
    maxSummaryLength: 300,
    requiresCover: false,
    requiresCategory: true,
    requiresTags: false,
    maxImages: 50
  },
  toutiao: {
    maxTitleLength: 64,
    maxSummaryLength: 200,
    requiresCover: true,
    requiresCategory: false,
    requiresTags: false,
    maxImages: 20
  },
  baijiahao: {
    maxTitleLength: 30,
    maxSummaryLength: 120,
    requiresCover: true,
    requiresCategory: true,
    requiresTags: false,
    maxImages: 20
  },
  sohu: {
    maxTitleLength: 60,
    maxSummaryLength: 200,
    requiresCover: true,
    requiresCategory: true,
    requiresTags: false,
    maxImages: 30
  },
  zhihu: {
    maxTitleLength: 100,
    maxSummaryLength: 300,
    requiresCover: false,
    requiresCategory: false,
    requiresTags: true,
    maxImages: 50
  },
  wechat: {
    maxTitleLength: 64,
    maxSummaryLength: 120,
    requiresCover: true,
    requiresCategory: false,
    requiresTags: false,
    maxImages: 50
  },
  zhuxiaobang: {
    maxTitleLength: 50,
    maxSummaryLength: 200,
    requiresCover: true,
    requiresCategory: true,
    requiresTags: true,
    maxImages: 30
  }
};

export function countArticleImages(contentHtml: string): number {
  return contentHtml.match(/<img\b[^>]*>/gi)?.length ?? 0;
}

export function getTextLength(contentHtml: string): number {
  return contentHtml
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim().length;
}

export function validateArticleForPlatform(
  article: Article,
  platform: PlatformId
): CompatibilityIssue[] {
  const rule = rules[platform];
  const issues: CompatibilityIssue[] = [];
  const imageCount = countArticleImages(article.contentHtml);

  if (!article.title.trim()) {
    issues.push({
      code: "TITLE_REQUIRED",
      field: "title",
      severity: "error",
      message: "标题不能为空"
    });
  } else if (article.title.length > rule.maxTitleLength) {
    issues.push({
      code: "TITLE_TOO_LONG",
      field: "title",
      severity: "error",
      message: `标题超过 ${rule.maxTitleLength} 字限制`
    });
  }

  if (article.summary.length > rule.maxSummaryLength) {
    issues.push({
      code: "SUMMARY_TOO_LONG",
      field: "summary",
      severity: "warning",
      message: `摘要超过 ${rule.maxSummaryLength} 字，填充时可能被截断`
    });
  }

  if (getTextLength(article.contentHtml) < 20) {
    issues.push({
      code: "CONTENT_TOO_SHORT",
      field: "contentHtml",
      severity: "error",
      message: "正文内容过短，至少需要 20 个可见字符"
    });
  }

  if (imageCount > rule.maxImages) {
    issues.push({
      code: "TOO_MANY_IMAGES",
      field: "contentHtml",
      severity: "error",
      message: `正文图片超过 ${rule.maxImages} 张限制`
    });
  }

  if (rule.requiresCover && !article.coverUrl.trim()) {
    issues.push({
      code: "COVER_REQUIRED",
      field: "coverUrl",
      severity: "error",
      message: "该平台要求设置封面"
    });
  }

  if (rule.requiresCategory && !article.category.trim()) {
    issues.push({
      code: "CATEGORY_REQUIRED",
      field: "category",
      severity: "error",
      message: "该平台要求选择分类"
    });
  }

  if (rule.requiresTags && article.tags.length === 0) {
    issues.push({
      code: "TAGS_REQUIRED",
      field: "tags",
      severity: "warning",
      message: "建议至少填写一个平台标签"
    });
  }

  if (/<iframe\b|<video\b|<table\b/i.test(article.contentHtml)) {
    issues.push({
      code: "RICH_TEXT_MAY_DOWNGRADE",
      field: "contentHtml",
      severity: "warning",
      message: "正文包含部分平台可能不支持的复杂富文本"
    });
  }

  return issues;
}
