import type { ImageLoaderProps } from "next/image";

/**
 * Appends width (and quality) query params so Next.js treats the loader as
 * width-aware. Hosts without a resize API ignore these params.
 *
 * @param src - Image URL from `next/image`
 * @param width - Requested pixel width
 * @param quality - Optional JPEG/WebP quality (1–100)
 */
function withWidthParams(
  src: string,
  width: number,
  quality?: number,
): string {
  if (/^https?:\/\//i.test(src)) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    if (quality != null) {
      url.searchParams.set("q", String(quality));
    }
    return url.toString();
  }

  const join = src.includes("?") ? "&" : "?";
  const parts = [`w=${width}`];
  if (quality != null) {
    parts.push(`q=${quality}`);
  }
  return `${src}${join}${parts.join("&")}`;
}

/**
 * Site-wide `next/image` loader (`images.loaderFile`). Media-host files are
 * served as stored (width/quality appended for Next srcset). Unsplash and
 * ImageKit still accept real transform params.
 *
 * @param props - Loader props from `next/image`
 */
export default function imageLoader(props: ImageLoaderProps): string {
  const { src, width, quality } = props;

  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    const q = Math.max(quality ?? 75, width >= 640 ? 80 : 75);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(q));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "max");
    return url.toString();
  }

  if (src.startsWith("https://ik.imagekit.io/")) {
    const url = new URL(src);
    const q = width >= 640 || (quality != null && quality >= 85) ? 90 : 80;
    url.searchParams.set("tr", `w-${width},c-at_max,f-auto,q-${q}`);
    return url.toString();
  }

  return withWidthParams(src, width, quality);
}
