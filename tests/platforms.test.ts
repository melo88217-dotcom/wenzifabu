// @vitest-environment node

import { describe, expect, it } from "vitest";

// The local publishing runner is CommonJS because it runs outside Next.js.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { contentWithImageMarkers } = require("../local-assistant/platforms.cjs") as {
  contentWithImageMarkers(html: string): string;
};

describe("本地发布助手图片定位", () => {
  it("用稳定标记替换正文图片，保留文本和图片顺序", () => {
    expect(
      contentWithImageMarkers(
        '<p>开头</p><img src="/api/media/one.png"><p>中间</p><img src="/api/media/two.png">'
      )
    ).toBe("<p>开头</p>__ZHUWEN_IMAGE_0__<p>中间</p>__ZHUWEN_IMAGE_1__");
  });
});
