import { createHash } from "node:crypto";

import {
  isLocalMediaConfigured,
  localDeleteUpload,
  localPutUpload,
} from "@/lib/cdn/local-media";

/**
 * Local media storage on the same Hostinger Node app: files under
 * `${MEDIA_UPLOAD_DIR}/` (default `<cwd>/uploads`), public at
 * `${MEDIA_PUBLIC_URL}/uploads/...`, served by `GET /uploads/[...path]`.
 *
 * Set `MEDIA_UPLOAD_DIR` outside Hostinger `hbuilds/` so redeploys keep files.
 * Keys include a content hash so URL changes invalidate long-lived caches.
 */

const ALLOWED_EXT = new Set([
  "webp",
  "jpg",
  "jpeg",
  "png",
  "avif",
  "gif",
  "pdf",
  "mp4",
  "webm",
  "mov",
]);

const KEY_RE =
  /^[a-z0-9][a-z0-9_-]*(\/[a-z0-9][a-z0-9._-]*){0,4}\.([a-z0-9]{2,5})$/;

/** Public base, e.g. `https://example.com` (no trailing slash). */
export function mediaPublicBase(): string | null {
  const base = process.env.MEDIA_PUBLIC_URL?.trim().replace(/\/+$/, "");
  return base || null;
}

/** Whether uploads are configured (`MEDIA_PUBLIC_URL` + local disk). */
export function isMediaHostConfigured(): boolean {
  return Boolean(mediaPublicBase() && isLocalMediaConfigured());
}

/**
 * Public URL for a stored key.
 *
 * @param key - Path under `uploads/`
 */
export function mediaHostUrl(key: string): string {
  const base = mediaPublicBase();
  if (!base) throw new Error("MEDIA_PUBLIC_URL is not set");
  return `${base}/uploads/${key}`;
}

/**
 * Stored key for a URL on this media host, or null for any other URL.
 *
 * @param url - Public file URL
 */
export function mediaHostKeyFromUrl(url: string): string | null {
  const base = mediaPublicBase();
  if (!base) return null;
  const prefix = `${base}/uploads/`;
  return url.startsWith(prefix) ? url.slice(prefix.length) : null;
}

/**
 * Builds a unique, URL-safe key: `<folder>/<name>-<content hash>.<ext>`.
 *
 * @param folder - Top folder, e.g. `cms` or `pdfs`
 * @param filename - Original filename (extension is dropped)
 * @param buffer - File bytes (hashed into the name)
 * @param ext - Stored extension without the dot
 */
export function buildMediaKey(
  folder: string,
  filename: string,
  buffer: Buffer,
  ext: string,
): string {
  const name =
    filename
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "file";
  const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 12);
  return `${folder}/${name}-${hash}.${ext.toLowerCase()}`;
}

/**
 * Rejects path traversal and unexpected extensions.
 *
 * @param key - Candidate storage key
 */
function assertSafeMediaKey(key: string): void {
  const normalized = key.toLowerCase().trim();
  const match = KEY_RE.exec(normalized);
  if (
    !match ||
    key.includes("..") ||
    normalized !== key ||
    !ALLOWED_EXT.has(match[2])
  ) {
    throw Object.assign(new Error("Media host: Invalid key"), {
      permanent: true,
    });
  }
}

/**
 * Stores a file on local disk under `MEDIA_UPLOAD_DIR`.
 *
 * @param key - Path under `uploads/` (from {@link buildMediaKey})
 * @param buffer - File bytes
 * @param _mime - MIME type (unused; kept for call-site compatibility)
 * @returns Public URL and stored size
 */
export async function putMediaFile(
  key: string,
  buffer: Buffer,
  _mime: string,
): Promise<{ url: string; sizeBytes: number }> {
  assertSafeMediaKey(key);
  if (!isMediaHostConfigured()) {
    throw new Error("Media host is not configured");
  }

  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await localPutUpload(key, buffer);
      return { url: mediaHostUrl(key), sizeBytes: buffer.length };
    } catch (error) {
      if ((error as { permanent?: boolean }).permanent) throw error;
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
  }
  throw lastError instanceof Error ? lastError : new Error("Media host failed");
}

/**
 * Removes a file from local disk. Missing files are not an error.
 *
 * @param key - Path under `uploads/`
 */
export async function deleteMediaFile(key: string): Promise<void> {
  assertSafeMediaKey(key);
  if (!isMediaHostConfigured()) {
    throw new Error("Media host is not configured");
  }

  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await localDeleteUpload(key);
      return;
    } catch (error) {
      if ((error as { permanent?: boolean }).permanent) throw error;
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
  }
  throw lastError instanceof Error ? lastError : new Error("Media host failed");
}
