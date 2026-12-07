import type { VideosModuleItem } from "@/content/types/page-modules";
import { mediaVideoPosterUrl } from "@/lib/cdn/media-url";
import {
  fetchYouTubeVideos,
  parseYouTubeId,
  type YouTubeVideo,
  youTubeWatchUrl,
} from "@/lib/youtube";

/**
 * Unified playlist entry for YouTube embeds and hosted native playback.
 * `source: "cloudinary"` is the legacy CMS wire value for media-host uploads.
 */
export type PlaylistVideo = YouTubeVideo & {
  source: "youtube" | "cloudinary";
  /** Direct file URL when `source` is a hosted upload */
  playbackUrl?: string;
};

/**
 * Stable id for a hosted playlist row.
 *
 * @param item - Hosted videos-module item
 */
function hostedPlaylistId(item: VideosModuleItem): string {
  const key = item.publicId || item.cloudinaryUrl || "video";
  return `cld-${key.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 64)}`;
}

/**
 * Maps a hosted CMS video item to a playlist video (no network).
 *
 * @param item - Hosted videos-module item (`type: "cloudinary"` wire value)
 */
export function playlistVideoFromHosted(
  item: VideosModuleItem,
): PlaylistVideo | null {
  if (item.type !== "cloudinary" || !item.cloudinaryUrl?.trim()) return null;
  const playbackUrl = item.cloudinaryUrl.trim();
  return {
    id: hostedPlaylistId(item),
    title: item.title?.trim() || "Campus video",
    channel: "Nirvana Yoga School",
    channelUrl: "https://www.nirvanayogaschoolindia.com",
    thumbnailUrl:
      item.thumbnailUrl?.trim() ||
      mediaVideoPosterUrl(playbackUrl) ||
      playbackUrl,
    durationSeconds: item.durationSeconds ?? 0,
    source: "cloudinary",
    playbackUrl,
  };
}

/**
 * Builds a mixed YouTube + hosted-upload playlist from videos-module items.
 *
 * @param items - Normalized `page_modules.videos.items`
 */
export async function resolvePlaylistVideos(
  items: VideosModuleItem[],
): Promise<PlaylistVideo[]> {
  const playlist: PlaylistVideo[] = [];

  for (const item of items) {
    if (item.type === "youtube") {
      const id = parseYouTubeId(item.youtubeUrl ?? "");
      if (!id) continue;
      const [video] = await fetchYouTubeVideos([youTubeWatchUrl(id)]);
      if (!video) continue;
      playlist.push({
        ...video,
        title: item.title?.trim() || video.title,
        source: "youtube",
      });
      continue;
    }

    const hostedVideo = playlistVideoFromHosted(item);
    if (hostedVideo) playlist.push(hostedVideo);
  }

  return playlist;
}

/**
 * Adapts legacy YouTube-only arrays for the shared player.
 *
 * @param videos - YouTube metadata rows
 */
export function asYouTubePlaylist(videos: YouTubeVideo[]): PlaylistVideo[] {
  return videos.map((video) => ({ ...video, source: "youtube" as const }));
}
