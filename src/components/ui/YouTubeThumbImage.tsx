"use client";

import type { ImageProps } from "next/image";
import { useState } from "react";
import Image from "@/components/ui/CdnImage";
import { nextYouTubeThumbnailUrl, youTubeThumbnailUrl } from "@/lib/youtube";

type YouTubeThumbImageProps = Omit<ImageProps, "src" | "onError"> & {
  /** YouTube video ID used to build the thumbnail URL when `src` is unset */
  videoId: string;
  /** Optional override (registry / CMS); defaults to maxres via {@link youTubeThumbnailUrl} */
  src?: string;
  /**
   * Smaller 16:9-safe poster for tiles far below maxres size (the image loader
   * does not resize YouTube hosts). `mq` = 320px, `sd` = 640px. Omit for maxres.
   */
  maxQuality?: "sd" | "mq";
};

/**
 * Swaps a `maxresdefault` thumbnail URL for a lighter file.
 *
 * @param url - Thumbnail URL
 * @param quality - Target quality, if any
 */
function capThumbnailQuality(url: string, quality?: "sd" | "mq"): string {
  if (!quality || !url.includes("/maxresdefault.")) return url;
  const file = quality === "mq" ? "/mqdefault." : "/sddefault.";
  return url.replace("/maxresdefault.", file);
}

/**
 * Next/Image for YouTube posters. Starts at maxres (or `maxQuality`) and steps
 * down (maxres → sd → hq) via {@link nextYouTubeThumbnailUrl} on load error.
 *
 * @param props - videoId, optional src override, optional maxQuality, and standard Image props
 */
export default function YouTubeThumbImage({
  videoId,
  src,
  maxQuality,
  alt = "",
  ...props
}: YouTubeThumbImageProps) {
  const initial = capThumbnailQuality(
    src?.trim() || youTubeThumbnailUrl(videoId),
    maxQuality,
  );
  const [currentSrc, setCurrentSrc] = useState(initial);
  const [seenSrc, setSeenSrc] = useState(initial);
  if (seenSrc !== initial) {
    setSeenSrc(initial);
    setCurrentSrc(initial);
  }

  return (
    <Image
      {...props}
      alt={alt}
      src={currentSrc}
      onError={() => {
        const next = nextYouTubeThumbnailUrl(currentSrc);
        if (next) setCurrentSrc(next);
      }}
    />
  );
}
