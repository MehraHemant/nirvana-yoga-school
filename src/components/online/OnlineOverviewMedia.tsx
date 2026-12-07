"use client";

import { useState } from "react";
import YouTubeThumbImage from "@/components/ui/YouTubeThumbImage";
import type { OverviewMediaItem } from "@/content/types";
import { Play } from "@/icons";
import { buildYouTubeEmbedUrl, parseYouTubeId } from "@/lib/youtube";

type OnlineOverviewMediaProps = {
  items: OverviewMediaItem[];
  /** Course title, used for accessible labels */
  title?: string;
};

/**
 * One YouTube video behind a poster. The iframe loads only after a click,
 * so the page does not pay for the YouTube player up front.
 *
 * @param props.videoId - YouTube video id
 * @param props.poster - Optional poster override
 * @param props.label - Accessible name for the video
 */
function OverviewVideo({
  videoId,
  poster,
  label,
}: {
  videoId: string;
  poster?: string;
  label: string;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-ink/5 bg-ink shadow-card">
      {playing ? (
        <iframe
          src={buildYouTubeEmbedUrl(videoId, true)}
          title={label}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full"
          aria-label={`Play video: ${label}`}
        >
          <YouTubeThumbImage
            videoId={videoId}
            src={poster}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 900px"
            className="object-cover"
          />
          <span className="absolute inset-0 bg-ink/20 transition-colors group-hover:bg-ink/30" />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-primary shadow-lg transition-transform group-hover:scale-105 sm:h-20 sm:w-20">
            <Play size={28} className="ml-1" />
          </span>
        </button>
      )}
    </div>
  );
}

/**
 * Overview video for online courses: the first YouTube video in the overview
 * media. Images are shown separately in {@link OnlineGallerySection}.
 *
 * @param props.items - Overview media rows from page modules
 * @param props.title - Course title for labels
 */
export default function OnlineOverviewMedia({
  items,
  title = "Course overview",
}: OnlineOverviewMediaProps) {
  const video = items
    .filter((item) => item.type === "video" && item.url?.trim())
    .map((item) => ({ item, id: parseYouTubeId(item.url.trim()) }))
    .find((entry) => entry.id);

  if (!video?.id) return null;

  return (
    <OverviewVideo
      videoId={video.id}
      poster={video.item.poster?.trim() || undefined}
      label={video.item.title || title}
    />
  );
}
