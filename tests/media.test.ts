import { mkdtemp, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getMediaUrl,
  readStoredImage,
  storeUploadedImage
} from "@/lib/server/media";

function uploadableImage(bytes: number[], name = "room.png") {
  const contents = Uint8Array.from(bytes);
  return {
    name,
    size: contents.byteLength,
    async arrayBuffer() {
      return contents.buffer.slice(
        contents.byteOffset,
        contents.byteOffset + contents.byteLength
      );
    }
  };
}

describe("本地媒体库", () => {
  it("保存图片副本并通过受管理地址读取", async () => {
    const mediaRoot = await mkdtemp(join(tmpdir(), "zhuwen-media-"));
    const uploaded = await storeUploadedImage(
      uploadableImage([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      mediaRoot
    );

    expect(uploaded.url).toBe(getMediaUrl(uploaded.filename));
    expect(uploaded.mimeType).toBe("image/png");
    expect(await readdir(join(mediaRoot, "uploads"))).toContain(uploaded.filename);

    const stored = await readStoredImage(uploaded.filename, mediaRoot);
    expect(stored?.mimeType).toBe("image/png");
    expect(stored?.contents.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );
  });

  it("拒绝伪装成图片的内容和非法读取路径", async () => {
    const mediaRoot = await mkdtemp(join(tmpdir(), "zhuwen-media-"));
    await expect(
      storeUploadedImage(uploadableImage([1, 2, 3], "not-an-image.jpg"), mediaRoot)
    ).rejects.toThrow("仅支持 JPG、PNG、GIF 或 WebP 图片");
    await expect(readStoredImage("../app.json", mediaRoot)).resolves.toBeNull();
  });
});
