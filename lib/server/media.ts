import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

const imageFormats = {
  jpg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp"
} as const;

type ImageExtension = keyof typeof imageFormats;

export interface UploadedImage {
  filename: string;
  url: string;
  mimeType: (typeof imageFormats)[ImageExtension];
  size: number;
}

interface UploadableImage {
  name: string;
  size: number;
  arrayBuffer(): Promise<ArrayBuffer>;
}

function getMediaDirectory(mediaRoot = process.env.MEDIA_ROOT): string {
  const configuredRoot = mediaRoot?.trim();
  if (!configuredRoot) {
    throw new Error("缺少 MEDIA_ROOT，无法保存本地图片。");
  }

  const root = resolve(configuredRoot);
  const uploads = resolve(root, "uploads");
  if (!uploads.startsWith(`${root}\\`) && uploads !== root) {
    throw new Error("本地图片目录配置无效。");
  }
  return uploads;
}

function detectImageExtension(contents: Uint8Array): ImageExtension | null {
  if (
    contents.length >= 3 &&
    contents[0] === 0xff &&
    contents[1] === 0xd8 &&
    contents[2] === 0xff
  ) {
    return "jpg";
  }
  if (
    contents.length >= 8 &&
    contents[0] === 0x89 &&
    contents[1] === 0x50 &&
    contents[2] === 0x4e &&
    contents[3] === 0x47 &&
    contents[4] === 0x0d &&
    contents[5] === 0x0a &&
    contents[6] === 0x1a &&
    contents[7] === 0x0a
  ) {
    return "png";
  }
  if (
    contents.length >= 6 &&
    String.fromCharCode(...contents.subarray(0, 6)) === "GIF87a"
  ) {
    return "gif";
  }
  if (
    contents.length >= 6 &&
    String.fromCharCode(...contents.subarray(0, 6)) === "GIF89a"
  ) {
    return "gif";
  }
  if (
    contents.length >= 12 &&
    String.fromCharCode(...contents.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...contents.subarray(8, 12)) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

function parseStoredFilename(filename: string): ImageExtension | null {
  const match = filename.match(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|gif|webp)$/i
  );
  const extension = match?.[1]?.toLowerCase();
  return extension && extension in imageFormats
    ? (extension as ImageExtension)
    : null;
}

export function getMediaUrl(filename: string): string {
  return `/api/media/${filename}`;
}

export async function storeUploadedImage(
  file: UploadableImage,
  mediaRoot?: string
): Promise<UploadedImage> {
  if (!file.size) {
    throw new Error("请选择非空图片文件。");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("单张图片不能超过 15 MB。");
  }

  const contents = new Uint8Array(await file.arrayBuffer());
  const extension = detectImageExtension(contents);
  if (!extension) {
    throw new Error("仅支持 JPG、PNG、GIF 或 WebP 图片。");
  }

  const filename = `${randomUUID()}.${extension}`;
  const destination = join(getMediaDirectory(mediaRoot), filename);
  await mkdir(getMediaDirectory(mediaRoot), { recursive: true });
  await writeFile(destination, contents, { flag: "wx" });

  return {
    filename,
    url: getMediaUrl(filename),
    mimeType: imageFormats[extension],
    size: contents.byteLength
  };
}

export async function readStoredImage(
  filename: string,
  mediaRoot?: string
): Promise<{ contents: Buffer; mimeType: (typeof imageFormats)[ImageExtension] } | null> {
  const extension = parseStoredFilename(filename);
  if (!extension) return null;

  try {
    return {
      contents: await readFile(join(getMediaDirectory(mediaRoot), filename)),
      mimeType: imageFormats[extension]
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
