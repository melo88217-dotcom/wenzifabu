"use strict";

const path = require("node:path");
const { htmlToText, imageSources } = require("./html.cjs");

class LoginRequiredError extends Error {}
class SelectorNotFoundError extends Error {}

const genericProfile = {
  titleSelectors: [
    "input[placeholder*='标题']",
    "textarea[placeholder*='标题']",
    "input[name='title']",
    "textarea[name='title']"
  ],
  contentSelectors: [
    "[contenteditable='true'][role='textbox']",
    ".ProseMirror[contenteditable='true']",
    ".ql-editor[contenteditable='true']",
    "[contenteditable='true']"
  ],
  imageInputSelectors: ["input[type='file'][accept*='image']"]
};

const platformProfiles = {
  website: genericProfile,
  toutiao: genericProfile,
  baijiahao: genericProfile,
  sohu: genericProfile,
  zhihu: genericProfile,
  wechat: genericProfile,
  zhuxiaobang: genericProfile
};

function mergeProfiles(overrides) {
  if (!overrides || typeof overrides !== "object") return platformProfiles;
  return Object.fromEntries(
    Object.entries(platformProfiles).map(([platform, profile]) => [
      platform,
      {
        ...profile,
        ...(overrides[platform] && typeof overrides[platform] === "object"
          ? overrides[platform]
          : {})
      }
    ])
  );
}

async function findVisible(page, selectors, label) {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();
    try {
      if (await locator.isVisible({ timeout: 1_500 })) return locator;
    } catch {
      // A selector not found on this platform is expected; continue to the next one.
    }
  }
  throw new SelectorNotFoundError(`未找到${label}。请在本地适配配置中校准对应选择器。`);
}

async function findOptional(page, selectors) {
  try {
    return await findVisible(page, selectors, "图片上传控件");
  } catch (error) {
    if (error instanceof SelectorNotFoundError) return null;
    throw error;
  }
}

async function looksLikeLoginPage(page) {
  const url = page.url().toLowerCase();
  if (/(login|signin|passport|auth)/.test(url)) return true;
  const text = (await page.locator("body").innerText({ timeout: 5_000 })).slice(0, 4_000);
  return /(扫码登录|登录后|手机验证码登录|请先登录|密码登录)/.test(text);
}

async function pasteContent(page, locator, html) {
  const plainText = htmlToText(html);
  await locator.click();
  await page.keyboard.press("Control+A");

  try {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"], {
      origin: new URL(page.url()).origin
    });
    await page.evaluate(
      async ({ richText, text }) => {
        const item = new ClipboardItem({
          "text/html": new Blob([richText], { type: "text/html" }),
          "text/plain": new Blob([text], { type: "text/plain" })
        });
        await navigator.clipboard.write([item]);
      },
      { richText: html, text: plainText }
    );
    await page.keyboard.press("Control+V");
  } catch {
    await page.keyboard.insertText(plainText);
  }
}

function imageMarker(index) {
  return `__ZHUWEN_IMAGE_${index}__`;
}

function contentWithImageMarkers(html) {
  let index = 0;
  return html.replace(/<img\b[^>]*>/gi, () => imageMarker(index++));
}

async function selectImageMarker(editor, marker) {
  return editor.evaluate((element, targetMarker) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const position = node.textContent?.indexOf(targetMarker) ?? -1;
      if (position >= 0) {
        const range = document.createRange();
        range.setStart(node, position);
        range.setEnd(node, position + targetMarker.length);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        return true;
      }
      node = walker.nextNode();
    }
    return false;
  }, marker);
}

async function removeImageMarker(editor, marker) {
  await editor.evaluate((element, targetMarker) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      if (node.textContent?.includes(targetMarker)) {
        node.textContent = node.textContent.replace(targetMarker, "");
        return;
      }
      node = walker.nextNode();
    }
  }, marker);
}

function mimeTypeFor(name) {
  const extension = path.extname(name).toLowerCase();
  return (
    {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".webp": "image/webp",
      ".svg": "image/svg+xml"
    }[extension] || "application/octet-stream"
  );
}

async function downloadUploadFile(source, controlUrl) {
  const url = new URL(source, controlUrl);
  if (!/^https?:$/.test(url.protocol)) return null;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`下载发布图片失败：${response.status} ${url.toString()}`);
  }
  const pathname = url.pathname.split("/").pop() || "upload-image";
  return {
    name: pathname.includes(".") ? pathname : `${pathname}.jpg`,
    mimeType: response.headers.get("content-type")?.split(";")[0] || mimeTypeFor(pathname),
    buffer: Buffer.from(await response.arrayBuffer())
  };
}

async function uploadArticleImages(page, selectors, article, controlUrl, editor) {
  const sources = imageSources(article.contentHtml);
  if (!sources.length) return 0;

  const input = await findOptional(page, selectors);
  if (!input) {
    throw new SelectorNotFoundError("未找到正文图片上传控件，请在本地适配配置中校准对应选择器。");
  }

  let uploaded = 0;
  for (const [index, source] of sources.entries()) {
    const marker = imageMarker(index);
    if (!(await selectImageMarker(editor, marker))) {
      throw new Error(`未找到第 ${index + 1} 张正文图片的插入位置。`);
    }
    const file = await downloadUploadFile(source, controlUrl);
    if (!file) continue;
    await input.setInputFiles(file);
    await removeImageMarker(editor, marker);
    uploaded += 1;
  }
  return uploaded;
}

async function uploadCoverImage(page, selectors, article, controlUrl) {
  if (!article.coverUrl) return false;
  const input = await findOptional(page, selectors);
  if (!input) {
    throw new SelectorNotFoundError("未找到封面上传控件，请在本地适配配置中校准对应选择器。");
  }
  const file = await downloadUploadFile(article.coverUrl, controlUrl);
  if (!file) return false;
  await input.setInputFiles(file);
  return true;
}

async function fillEditor({ page, task, controlUrl, profiles }) {
  const profile = profiles[task.platform] || genericProfile;
  if (await looksLikeLoginPage(page)) {
    throw new LoginRequiredError("平台会话未登录，请在已打开的浏览器窗口中完成登录后重新排队。");
  }

  const title = await findVisible(page, profile.titleSelectors, "标题输入框");
  await title.fill(task.article.title);

  const editor = await findVisible(page, profile.contentSelectors, "正文编辑器");
  await pasteContent(page, editor, contentWithImageMarkers(task.article.contentHtml));
  await uploadArticleImages(
    page,
    profile.imageInputSelectors || [],
    task.article,
    controlUrl,
    editor
  );
  await uploadCoverImage(
    page,
    profile.coverImageInputSelectors || profile.imageInputSelectors || [],
    task.article,
    controlUrl
  );
}

module.exports = {
  LoginRequiredError,
  SelectorNotFoundError,
  contentWithImageMarkers,
  fillEditor,
  mergeProfiles
};
