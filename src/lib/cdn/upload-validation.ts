import {
  ALLOWED_IMAGE_MIME,
  ALLOWED_PDF_MIME,
  ALLOWED_VIDEO_MIME,
  MAX_PDF_UPLOAD_BYTES,
  MAX_PDF_UPLOAD_LABEL,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_LABEL,
  MAX_VIDEO_UPLOAD_BYTES,
  MAX_VIDEO_UPLOAD_LABEL,
} from "@/lib/cdn/constants";
import type { CdnResourceType } from "@/lib/cdn/types";

/**
 * Maximum allowed image upload size in bytes.
 */
export function maxUploadBytes(): number {
  return MAX_UPLOAD_BYTES;
}

/**
 * Maximum allowed video upload size in bytes.
 */
export function maxVideoUploadBytes(): number {
  return MAX_VIDEO_UPLOAD_BYTES;
}

/**
 * Maximum allowed chat-knowledge PDF upload size in bytes.
 */
export function maxPdfUploadBytes(): number {
  return MAX_PDF_UPLOAD_BYTES;
}

/**
 * Infer resource type from a MIME type.
 *
 * @param mime - File MIME type
 */
export function resourceTypeFromMime(mime: string): CdnResourceType | null {
  if (
    ALLOWED_IMAGE_MIME.includes(mime as (typeof ALLOWED_IMAGE_MIME)[number])
  ) {
    return "image";
  }
  if (
    ALLOWED_VIDEO_MIME.includes(mime as (typeof ALLOWED_VIDEO_MIME)[number])
  ) {
    return "video";
  }
  return null;
}

/**
 * Validate an image upload before storing on the media host.
 *
 * @param file - Uploaded file metadata
 */
export function validateImageUpload(file: {
  size: number;
  type: string;
}): string | null {
  if (file.size > MAX_UPLOAD_BYTES) {
    return `File exceeds ${MAX_UPLOAD_LABEL} limit`;
  }
  if (
    !ALLOWED_IMAGE_MIME.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME)[number],
    )
  ) {
    return "Only JPEG, PNG, and WebP images are allowed";
  }
  return null;
}

/**
 * Validate a video upload before storing on the media host.
 *
 * @param file - Uploaded file metadata
 */
export function validateVideoUpload(file: {
  size: number;
  type: string;
}): string | null {
  if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
    return `File exceeds ${MAX_VIDEO_UPLOAD_LABEL} limit`;
  }
  if (
    !ALLOWED_VIDEO_MIME.includes(
      file.type as (typeof ALLOWED_VIDEO_MIME)[number],
    )
  ) {
    return "Only MP4, WebM, and QuickTime videos are allowed";
  }
  return null;
}

/**
 * Validate an image or video upload based on MIME type.
 *
 * @param file - Uploaded file metadata
 */
export function validateMediaUpload(file: {
  size: number;
  type: string;
}): string | null {
  const resourceType = resourceTypeFromMime(file.type);
  if (resourceType === "image") return validateImageUpload(file);
  if (resourceType === "video") return validateVideoUpload(file);
  return "Unsupported file type. Use JPEG/PNG/WebP images or MP4/WebM/MOV videos.";
}

/**
 * Validate a PDF upload for chat RAG knowledge.
 * Accepts empty / octet-stream MIME when the filename ends with `.pdf`
 * (common in some browsers).
 *
 * @param file - Uploaded file metadata
 */
export function validatePdfUpload(file: {
  size: number;
  type: string;
  name?: string;
}): string | null {
  if (file.size <= 0) {
    return "PDF file is empty";
  }
  if (file.size > MAX_PDF_UPLOAD_BYTES) {
    return `File exceeds ${MAX_PDF_UPLOAD_LABEL} limit`;
  }
  const mime = (file.type || "").toLowerCase().trim();
  const name = (file.name || "").toLowerCase();
  const looksLikePdf =
    name.endsWith(".pdf") ||
    mime === "application/pdf" ||
    mime === "application/x-pdf";
  const looseMimeOk =
    !mime ||
    mime === "application/octet-stream" ||
    mime === "binary/octet-stream";
  if (
    !ALLOWED_PDF_MIME.includes(mime as (typeof ALLOWED_PDF_MIME)[number]) &&
    !(looksLikePdf && (looseMimeOk || mime === "application/x-pdf"))
  ) {
    return "Only PDF files are allowed";
  }
  return null;
}
