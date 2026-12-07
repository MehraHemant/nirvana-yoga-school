import { compressImage } from "@/lib/cdn/compress-image";
import {
  buildMediaKey,
  deleteMediaFile,
  isMediaHostConfigured,
  mediaHostKeyFromUrl,
  putMediaFile,
} from "@/lib/cdn/media-host";
import type { CdnResourceType, CdnUploadResult } from "@/lib/cdn/types";
import { resourceTypeFromMime } from "@/lib/cdn/upload-validation";

/**
 * All uploads go to local disk on the same Hostinger Node app:
 * - images → compressed to ≤150 KB WebP (≤1920px)
 * - PDFs and videos → stored unchanged (no transcoding; upload web-ready MP4s)
 */

const VIDEO_EXT: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

export type { CdnResourceType, CdnUploadResult };

/** Whether uploads can be stored. */
export function isStorageConfigured(): boolean {
  return isMediaHostConfigured();
}

/**
 * Stores an image or video upload.
 *
 * @param buffer - File bytes
 * @param options - MIME type, filename, resource type
 */
export async function uploadMedia(
  buffer: Buffer,
  options: { mime: string; filename?: string; resourceType?: CdnResourceType },
): Promise<CdnUploadResult> {
  const resourceType =
    options.resourceType ?? resourceTypeFromMime(options.mime) ?? "image";
  if (resourceType === "video") {
    const key = buildMediaKey(
      "videos",
      options.filename ?? "video",
      buffer,
      VIDEO_EXT[options.mime] ?? "mp4",
    );
    const stored = await putMediaFile(key, buffer, options.mime);
    return {
      url: stored.url,
      cdnKey: key,
      mime: options.mime,
      sizeBytes: stored.sizeBytes,
      resourceType: "video",
    };
  }
  if (resourceType === "raw") {
    return uploadPdf(buffer, { filename: options.filename, mime: options.mime });
  }

  const image = await compressImage(buffer);
  const key = buildMediaKey(
    "cms",
    options.filename ?? "image",
    image.buffer,
    image.ext,
  );
  const stored = await putMediaFile(key, image.buffer, image.mime);
  return {
    url: stored.url,
    cdnKey: key,
    mime: image.mime,
    sizeBytes: stored.sizeBytes,
    resourceType: "image",
    width: image.width || undefined,
    height: image.height || undefined,
  };
}

/**
 * Stores a PDF unchanged.
 *
 * @param buffer - PDF bytes
 * @param options - Optional filename and MIME
 */
export async function uploadPdf(
  buffer: Buffer,
  options?: { filename?: string; mime?: string },
): Promise<CdnUploadResult> {
  const key = buildMediaKey(
    "pdfs",
    options?.filename ?? "document.pdf",
    buffer,
    "pdf",
  );
  const stored = await putMediaFile(key, buffer, "application/pdf");
  return {
    url: stored.url,
    cdnKey: key,
    mime: options?.mime ?? "application/pdf",
    sizeBytes: stored.sizeBytes,
    resourceType: "raw",
  };
}

/**
 * Deletes a stored file from local media when the URL matches.
 *
 * @param asset - Stored URL and optional CDN key
 */
export async function deleteStoredMedia(asset: {
  url: string;
  cdnKey: string | null;
  mime?: string | null;
}): Promise<void> {
  const hostKey = mediaHostKeyFromUrl(asset.url);
  if (hostKey) {
    await deleteMediaFile(hostKey);
  }
}
