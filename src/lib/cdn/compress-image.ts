import sharp from "sharp";

/** Largest file stored for any image (150 KB). */
export const MAX_IMAGE_BYTES = 150 * 1024;

/** Widest image stored; larger images are scaled down. */
export const MAX_IMAGE_WIDTH = 1920;

/** Below this width the encoder stops shrinking and keeps the best result. */
const MIN_IMAGE_WIDTH = 480;

export type CompressedImage = {
  buffer: Buffer;
  mime: string;
  /** File extension without the dot */
  ext: string;
  width: number;
  height: number;
  /** True when the original already fitted the limits and was kept as-is */
  unchanged: boolean;
};

const PASSTHROUGH_FORMATS: Record<string, { mime: string; ext: string }> = {
  webp: { mime: "image/webp", ext: "webp" },
  jpeg: { mime: "image/jpeg", ext: "jpg" },
  png: { mime: "image/png", ext: "png" },
  avif: { mime: "image/avif", ext: "avif" },
};

/**
 * Encodes at the highest WebP quality that fits `maxBytes` for one width
 * (binary search over quality 40–88). Returns null when even quality 40
 * is too large.
 */
async function bestWebpAtWidth(
  input: Buffer,
  width: number,
  maxBytes: number,
  animated: boolean,
): Promise<Buffer | null> {
  const encode = (quality: number) =>
    sharp(input, { animated })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5, smartSubsample: true })
      .toBuffer();

  let low = 40;
  let high = 88;
  let best: Buffer | null = null;
  const floor = await encode(low);
  if (floor.length > maxBytes) return null;
  best = floor;
  while (high - low > 3) {
    const mid = Math.round((low + high) / 2);
    const attempt = await encode(mid);
    if (attempt.length <= maxBytes) {
      best = attempt;
      low = mid;
    } else {
      high = mid;
    }
  }
  return best;
}

/**
 * Fits an image within {@link MAX_IMAGE_BYTES} and {@link MAX_IMAGE_WIDTH}.
 *
 * - Already small enough (bytes and width): kept byte-for-byte.
 * - Otherwise: WebP at the highest quality that fits; if quality 40 is still
 *   too large, the width shrinks by 15% steps and it tries again.
 * - Transparency and animation are kept. EXIF orientation is applied.
 * - SVG is rasterized (an SVG upload can carry scripts).
 *
 * @param input - Original image bytes
 * @param options - Optional byte / width limits
 * @throws When the image cannot fit even at the minimum width
 */
export async function compressImage(
  input: Buffer,
  options: { maxBytes?: number; maxWidth?: number } = {},
): Promise<CompressedImage> {
  const maxBytes = options.maxBytes ?? MAX_IMAGE_BYTES;
  const maxWidth = options.maxWidth ?? MAX_IMAGE_WIDTH;
  const meta = await sharp(input, { animated: true }).metadata();
  const format = meta.format ?? "";
  const animated = (meta.pages ?? 1) > 1;
  const sourceWidth = meta.width ?? maxWidth;
  const frameHeight = meta.pageHeight ?? meta.height ?? 0;

  const passthrough = PASSTHROUGH_FORMATS[format];
  const rotated = (meta.orientation ?? 1) > 1;
  if (
    passthrough &&
    !animated &&
    !rotated &&
    input.length <= maxBytes &&
    sourceWidth <= maxWidth
  ) {
    return {
      buffer: input,
      ...passthrough,
      width: sourceWidth,
      height: frameHeight,
      unchanged: true,
    };
  }

  let width = Math.min(sourceWidth, maxWidth);
  while (width >= MIN_IMAGE_WIDTH || width === Math.min(sourceWidth, maxWidth)) {
    const buffer = await bestWebpAtWidth(input, width, maxBytes, animated);
    if (buffer) {
      const out = await sharp(buffer, { animated }).metadata();
      return {
        buffer,
        mime: "image/webp",
        ext: "webp",
        width: out.width ?? width,
        height: out.pageHeight ?? out.height ?? 0,
        unchanged: false,
      };
    }
    const next = Math.round(width * 0.85);
    if (next < MIN_IMAGE_WIDTH) break;
    width = next;
  }
  throw new Error(
    `Image cannot be compressed under ${Math.round(maxBytes / 1024)} KB`,
  );
}
