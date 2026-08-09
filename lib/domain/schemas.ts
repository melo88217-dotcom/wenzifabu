import { z } from "zod";
import {
  accountStatuses,
  articleStatuses,
  jobTargetStatuses,
  platformIds
} from "./types";
import { sanitizeRichText } from "./sanitize";

const optionalHttpUrl = z
  .union([z.url({ protocol: /^https?$/ }), z.literal("")])
  .optional();

export const createArticleSchema = z.object({
  title: z.string().trim().min(1, "请输入文章标题").max(120),
  summary: z.string().trim().max(300).default(""),
  contentHtml: z
    .string()
    .trim()
    .min(1, "请输入文章正文")
    .transform(sanitizeRichText),
  coverUrl: z.string().trim().max(2048).default(""),
  author: z.string().trim().max(80).default(""),
  sourceUrl: z
    .union([z.url({ protocol: /^https?$/ }), z.literal("")])
    .default(""),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).default([]),
  category: z.string().trim().max(50).default("")
});

export const updateArticleSchema = createArticleSchema.partial().extend({
  status: z.enum(articleStatuses).optional()
});

export const createPlatformAccountSchema = z.object({
  platform: z.enum(platformIds),
  displayName: z.string().trim().min(1, "请输入账号显示名称").max(80),
  subjectName: z.string().trim().min(1, "请输入账号主体").max(120),
  note: z.string().trim().max(300).default(""),
  publicUrl: z.union([z.url({ protocol: /^https?$/ }), z.literal("")]).default(""),
  publisherUrl: z.union([z.url({ protocol: /^https?$/ }), z.literal("")]).default("")
});

export const updatePlatformAccountSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  subjectName: z.string().trim().min(1).max(120).optional(),
  note: z.string().trim().max(300).optional(),
  publicUrl: z.union([z.url({ protocol: /^https?$/ }), z.literal("")]).optional(),
  publisherUrl: z.union([z.url({ protocol: /^https?$/ }), z.literal("")]).optional(),
  status: z.enum(accountStatuses).optional(),
  permissions: z.array(z.string()).optional()
});

export const createDistributionJobSchema = z.object({
  articleId: z.string().trim().min(1),
  accountIds: z
    .array(z.string().trim().min(1))
    .min(1, "请至少选择一个平台账号")
    .max(20)
});

export const updateJobTargetSchema = z.object({
  status: z.enum(jobTargetStatuses),
  draftUrl: optionalHttpUrl,
  publishedUrl: optionalHttpUrl,
  errorMessage: z.string().trim().max(1000).optional(),
  screenshotPath: z.string().trim().max(2048).optional(),
  assistantRequestedAt: z.iso.datetime().nullable().optional()
});
