"use client";

import { useRouter } from "next/navigation";
import {
  Bold,
  Check,
  Heading2,
  ImagePlus,
  Italic,
  Link,
  List,
  ListOrdered,
  Quote,
  Save,
  Send
} from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import type { Article } from "@/lib/domain/types";

const blankContent =
  "<h2>在这里输入小标题</h2><p>粘贴或输入文章正文。可用工具栏从本地选择图片，系统会保存一份受管理的副本，供后续矩阵发布使用。</p>";

interface UploadedImage {
  url: string;
}

export function ArticleEditor({ article }: { article?: Article }) {
  const router = useRouter();
  const contentRef = useRef<HTMLDivElement>(null);
  const bodyImageInputRef = useRef<HTMLInputElement>(null);
  const coverImageInputRef = useRef<HTMLInputElement>(null);
  const selectionRef = useRef<Range | null>(null);
  const [title, setTitle] = useState(article?.title ?? "");
  const [summary, setSummary] = useState(article?.summary ?? "");
  const [coverUrl, setCoverUrl] = useState(
    article?.coverUrl ?? "/demo/cover-renovation.svg"
  );
  const [author, setAuthor] = useState(
    article?.author ?? "长春筑家装饰设计"
  );
  const [sourceUrl, setSourceUrl] = useState(article?.sourceUrl ?? "");
  const [category, setCategory] = useState(article?.category ?? "装修设计");
  const [tags, setTags] = useState(article?.tags.join(", ") ?? "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  function rememberSelection() {
    const editor = contentRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (!editor.contains(range.commonAncestorContainer)) return;
    selectionRef.current = range.cloneRange();
  }

  function focusEditorAtSavedSelection() {
    const editor = contentRef.current;
    if (!editor) return null;

    editor.focus();
    const range = selectionRef.current;
    const nextRange =
      range && editor.contains(range.commonAncestorContainer)
        ? range
        : document.createRange();
    if (!range || !editor.contains(range.commonAncestorContainer)) {
      nextRange.selectNodeContents(editor);
      nextRange.collapse(false);
    }

    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(nextRange);
    return nextRange;
  }

  function format(command: string, value?: string) {
    focusEditorAtSavedSelection();
    document.execCommand(command, false, value);
    rememberSelection();
  }

  function insertImageUrl() {
    const url = window.prompt("请输入图片公开地址");
    if (!url) return;
    format("insertImage", url);
  }

  function insertUploadedImage(url: string, alt: string) {
    const range = focusEditorAtSavedSelection();
    if (!range) return;

    const image = document.createElement("img");
    image.src = url;
    image.alt = alt;
    range.insertNode(image);
    range.setStartAfter(image);
    range.collapse(true);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    rememberSelection();
  }

  async function uploadLocalImage(file: File): Promise<UploadedImage> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch("/api/media", {
      method: "POST",
      body: formData
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "图片上传失败");
    }
    return result.media as UploadedImage;
  }

  async function addBodyImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;

    setUploading(true);
    setMessage("");
    setIsError(false);
    try {
      for (const file of files) {
        const media = await uploadLocalImage(file);
        insertUploadedImage(media.url, file.name);
      }
      setMessage(`已添加 ${files.length} 张本地图片，保存文章后可用于矩阵发布。`);
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "图片上传失败");
    } finally {
      setUploading(false);
    }
  }

  async function setLocalCover(event: ChangeEvent<HTMLInputElement>) {
    const [file] = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setMessage("");
    setIsError(false);
    try {
      const media = await uploadLocalImage(file);
      setCoverUrl(media.url);
      setMessage("本地封面已添加，保存文章后可用于矩阵发布。");
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "封面上传失败");
    } finally {
      setUploading(false);
    }
  }

  async function save(next: "stay" | "distribute") {
    setSaving(true);
    setMessage("");
    setIsError(false);

    try {
      const payload = {
        title,
        summary,
        contentHtml: contentRef.current?.innerHTML ?? "",
        coverUrl,
        author,
        sourceUrl,
        category,
        tags: tags
          .split(/[,，]/)
          .map((item) => item.trim())
          .filter(Boolean),
        ...(next === "distribute" ? { status: "ready" } : {})
      };
      const response = await fetch(
        article ? `/api/articles/${article.id}` : "/api/articles",
        {
          method: article ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );
      const result = await response.json();
      if (!response.ok) {
        const detail = result.issues?.[0]?.message;
        throw new Error(detail || result.error || "文章保存失败");
      }

      const savedArticle = result.article as Article;
      setMessage(`已保存第 ${savedArticle.version} 版`);
      if (next === "distribute") {
        router.push(`/distribution?article=${savedArticle.id}`);
      } else if (!article) {
        router.replace(`/articles/${savedArticle.id}`);
      } else {
        router.refresh();
      }
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "文章保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="editor-layout">
      <article className="card editor-shell">
        <div className="editor-toolbar" aria-label="富文本工具栏">
          <button
            className="toolbar-button"
            type="button"
            title="二级标题"
            onClick={() => format("formatBlock", "h2")}
          >
            <Heading2 size={16} />
          </button>
          <button
            className="toolbar-button"
            type="button"
            title="加粗"
            onClick={() => format("bold")}
          >
            <Bold size={16} />
          </button>
          <button
            className="toolbar-button"
            type="button"
            title="斜体"
            onClick={() => format("italic")}
          >
            <Italic size={16} />
          </button>
          <button
            className="toolbar-button"
            type="button"
            title="引用"
            onClick={() => format("formatBlock", "blockquote")}
          >
            <Quote size={16} />
          </button>
          <button
            className="toolbar-button"
            type="button"
            title="无序列表"
            onClick={() => format("insertUnorderedList")}
          >
            <List size={16} />
          </button>
          <button
            className="toolbar-button"
            type="button"
            title="有序列表"
            onClick={() => format("insertOrderedList")}
          >
            <ListOrdered size={16} />
          </button>
          <button
            className="toolbar-button"
            type="button"
            title="上传本地图片"
            aria-label="上传本地图片"
            onMouseDown={rememberSelection}
            onClick={() => bodyImageInputRef.current?.click()}
            disabled={uploading}
          >
            <ImagePlus size={16} />
          </button>
          <button
            className="toolbar-button"
            type="button"
            title="插入网络图片地址"
            aria-label="插入网络图片地址"
            onClick={insertImageUrl}
            disabled={uploading}
          >
            <Link size={16} />
          </button>
        </div>
        <input
          ref={bodyImageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          multiple
          hidden
          onChange={addBodyImages}
        />
        <input
          className="editor-title"
          aria-label="文章标题"
          placeholder="输入文章标题"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <input
          className="editor-summary"
          aria-label="文章摘要"
          placeholder="输入文章摘要，平台不支持时会在预检中提示"
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
        />
        <div
          className="rich-editor"
          ref={contentRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={rememberSelection}
          onKeyUp={rememberSelection}
          onMouseUp={rememberSelection}
          dangerouslySetInnerHTML={{
            __html: article?.contentHtml ?? blankContent
          }}
        />
      </article>

      <aside className="card sticky-card">
        <div className="card-header">
          <div>
            <h2>文章设置</h2>
            <p>统一字段将在平台预检时转换</p>
          </div>
        </div>
        <div className="side-form">
          <label className="field">
            <span>封面</span>
            <div className="media-field">
              <input
                value={coverUrl}
                onChange={(event) => setCoverUrl(event.target.value)}
                placeholder="选择本地封面或输入公开地址"
              />
              <button
                className="button button-secondary button-small"
                type="button"
                onClick={() => coverImageInputRef.current?.click()}
                disabled={uploading}
              >
                <ImagePlus size={14} /> 选择本地封面
              </button>
            </div>
            <small>支持 JPG、PNG、GIF、WebP，单张不超过 15 MB。</small>
          </label>
          <input
            ref={coverImageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            hidden
            onChange={setLocalCover}
          />
          <label className="field">
            <span>作者</span>
            <input
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
            />
          </label>
          <label className="field">
            <span>分类</span>
            <input
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            />
          </label>
          <label className="field">
            <span>标签</span>
            <input
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="长春装修, 老房翻新"
            />
            <small>多个标签使用逗号分隔</small>
          </label>
          <label className="field">
            <span>官网原文地址</span>
            <input
              value={sourceUrl}
              onChange={(event) => setSourceUrl(event.target.value)}
              placeholder="https://"
            />
          </label>

          {message ? (
            <div
              className={`message ${
                isError ? "message-error" : "message-success"
              }`}
              role="status"
            >
              {isError ? null : <Check size={14} />} {message}
            </div>
          ) : null}

          <button
            className="button button-secondary"
            type="button"
            disabled={saving}
            onClick={() => save("stay")}
          >
            <Save size={16} />
            {saving ? "正在保存…" : "保存草稿"}
          </button>
          <button
            className="button button-primary"
            type="button"
            disabled={saving}
            onClick={() => save("distribute")}
          >
            <Send size={16} />
            保存并选择平台
          </button>
          <div className="save-line">
            <Check size={13} />
            服务器不会保存任何平台密码或 Cookie
          </div>
        </div>
      </aside>
    </div>
  );
}
