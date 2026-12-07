import "server-only";

import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Local disk storage for media under `MEDIA_UPLOAD_DIR` (defaults to
 * `<cwd>/uploads`). On Hostinger Node, set `MEDIA_UPLOAD_DIR` to a folder
 * outside `hbuilds/` so deploys do not wipe uploads.
 */

/** Absolute path to the uploads root (contains `cms/`, `pdfs/`, `videos/`). */
export function mediaUploadDir(): string {
  const configured = process.env.MEDIA_UPLOAD_DIR?.trim();
  if (configured) return path.resolve(configured);
  return path.join(process.cwd(), "uploads");
}

/** Whether local media disk storage is available (always true with a default). */
export function isLocalMediaConfigured(): boolean {
  return true;
}

/**
 * Absolute path for a storage key. Rejects traversal outside the upload root.
 *
 * @param key - Path under uploads (e.g. `cms/file-abc.webp`)
 */
export function resolveMediaPath(key: string): string {
  const root = mediaUploadDir();
  const absolute = path.resolve(root, key);
  const relative = path.relative(root, absolute);
  if (
    relative.startsWith("..") ||
    path.isAbsolute(relative) ||
    relative.includes("\0")
  ) {
    throw Object.assign(new Error("Media host: Invalid key"), {
      permanent: true,
    });
  }
  return absolute;
}

/**
 * Writes bytes to `MEDIA_UPLOAD_DIR/<key>`.
 *
 * @param key - Path under uploads
 * @param buffer - File bytes
 */
export async function localPutUpload(
  key: string,
  buffer: Buffer,
): Promise<void> {
  const absolute = resolveMediaPath(key);
  await mkdir(path.dirname(absolute), { recursive: true });
  await writeFile(absolute, buffer);
}

/**
 * Deletes `MEDIA_UPLOAD_DIR/<key>`. Missing files are ignored.
 *
 * @param key - Path under uploads
 */
export async function localDeleteUpload(key: string): Promise<void> {
  const absolute = resolveMediaPath(key);
  try {
    await unlink(absolute);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}
