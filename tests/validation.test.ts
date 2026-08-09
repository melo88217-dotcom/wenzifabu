import { describe, expect, it } from "vitest";
import {
  countArticleImages,
  validateArticleForPlatform
} from "@/lib/domain/compatibility";
import type { Article } from "@/lib/domain/types";

const baseArticle: Article = {
  id: "article-test",
  organizationId: "org-demo",
  title: "小户型装修如何兼顾收纳与采光",
  summary: "通过动线、柜体和材质设计，改善小户型的使用体验。",
  contentHtml:
    "<h2>先整理空间动线</h2><p>减少无效走廊，让客厅、餐厅和收纳区域形成顺畅的生活动线。</p><img src=\"/demo-1.jpg\" alt=\"客厅\" />",
  coverUrl: "/demo-cover.jpg",
  author: "长春某某装饰设计",
  sourceUrl: "",
  tags: ["小户型", "收纳"],
  category: "装修设计",
  status: "draft",
  version: 1,
  createdAt: "2026-07-24T09:00:00.000Z",
  updatedAt: "2026-07-24T09:00:00.000Z"
};

describe("文章兼容性检查", () => {
  it("统计正文图片数量", () => {
    expect(countArticleImages(baseArticle.contentHtml)).toBe(1);
  });

  it("头条号完整文章通过校验", () => {
    expect(validateArticleForPlatform(baseArticle, "toutiao")).toEqual([]);
  });

  it("住小帮缺少封面时返回阻断项", () => {
    const issues = validateArticleForPlatform(
      { ...baseArticle, coverUrl: "" },
      "zhuxiaobang"
    );

    expect(issues).toContainEqual(
      expect.objectContaining({
        field: "coverUrl",
        severity: "error"
      })
    );
  });

  it("微信公众号标题超长时返回明确提示", () => {
    const issues = validateArticleForPlatform(
      { ...baseArticle, title: "装".repeat(65) },
      "wechat"
    );

    expect(issues).toContainEqual(
      expect.objectContaining({
        field: "title",
        severity: "error"
      })
    );
  });
});
