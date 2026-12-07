/**
 * Hostname of `MEDIA_PUBLIC_URL` (media subdomain), for
 * `next/image` remotePatterns.
 */
export function mediaPublicHostname(): string | null {
  const base = process.env.MEDIA_PUBLIC_URL?.trim();
  if (!base) return null;
  try {
    return new URL(base).hostname;
  } catch {
    return null;
  }
}
