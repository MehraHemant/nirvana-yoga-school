/**
 * Delivery URL helpers for media-host assets.
 * Width/transform parameters are not rewritten — media-host serves files as stored.
 *
 * @param url - Original media URL
 * @param _width - Unused; kept for call-site compatibility
 */
export function mediaSizedUrl(url: string, _width = 320): string {
  return url.trim();
}

/** Thumbnail-sized delivery URL helper (pass-through). */
export const mediaThumbUrl = mediaSizedUrl;

/** Hero main stage URL helper (pass-through). */
export function mediaHeroUrl(url: string, width = 1280): string {
  return mediaSizedUrl(url, width);
}

/**
 * Poster URL for a hosted video. Media-host does not derive still frames;
 * callers should use an explicit thumbnail when available.
 *
 * @param _videoUrl - Direct video delivery URL
 */
export function mediaVideoPosterUrl(_videoUrl: string): string {
  return "";
}
