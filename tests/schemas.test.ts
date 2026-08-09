import { describe, expect, it } from "vitest";
import {
  createArticleSchema,
  createPlatformAccountSchema,
  updateJobTargetSchema
} from "@/lib/domain/schemas";

describe("API 输入安全边界", () => {
  it("保存文章前移除脚本、事件属性和危险图片地址", () => {
    const result = createArticleSchema.parse({
      title: "测试文章",
      summary: "",
      contentHtml:
        '<p onclick="alert(1)">正文内容足够长，用于完成富文本安全测试。</p><script>alert(1)</script><img src="javascript:alert(1)" onerror="alert(1)">'
    });

    expect(result.contentHtml).toContain("<p>");
    expect(result.contentHtml).not.toContain("<script");
    expect(result.contentHtml).not.toContain("onclick");
    expect(result.contentHtml).not.toContain("onerror");
    expect(result.contentHtml).not.toContain("javascript:");
  });

  it("任务公开地址只允许 http 或 https", () => {
    expect(() =>
      updateJobTargetSchema.parse({
        status: "published",
        publishedUrl: "javascript:alert(1)"
      })
    ).toThrow();
    expect(
      updateJobTargetSchema.parse({
        status: "published",
        publishedUrl: "https://example.com/article"
      }).publishedUrl
    ).toBe("https://example.com/article");
  });

  it("保留受管理的本地图片地址，不保存用户电脑的文件路径", () => {
    const result = createArticleSchema.parse({
      title: "测试文章",
      summary: "",
      contentHtml:
        '<p>用于图片地址测试的正文内容足够长。</p><img src="/api/media/11111111-1111-1111-1111-111111111111.png" alt="测试图片">'
    });

    expect(result.contentHtml).toContain(
      "/api/media/11111111-1111-1111-1111-111111111111.png"
    );
  });

  it("平台账号只接受安全的公开主页和发布后台地址", () => {
    const account = createPlatformAccountSchema.parse({
      platform: "website",
      displayName: "Example website",
      subjectName: "Example company",
      publicUrl: "https://example.com",
      publisherUrl: "https://example.com/admin"
    });

    expect(account.publisherUrl).toBe("https://example.com/admin");
    expect(() =>
      createPlatformAccountSchema.parse({
        platform: "website",
        displayName: "Example website",
        subjectName: "Example company",
        publisherUrl: "javascript:alert(1)"
      })
    ).toThrow();
  });
});
