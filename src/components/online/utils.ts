export function parseUsdPrice(price: string): number | null {
  const match = price.match(/\$?\s*([\d,]+(?:\.\d+)?)/);
  if (!match) return null;
  return Number.parseFloat(match[1].replace(/,/g, ""));
}

export function formatUsd(amount: number): string {
  return `$${Math.round(amount)} USD`;
}

/** Matches the Teachable enroll URL used by "Buy Now" (`/enroll/<id>`). */
const ENROLL_RE = /\/enroll\/\d+/;

/**
 * Free-preview (free trial) link for an online course.
 *
 * Order: an explicit link set in admin (overview CTA), then the course's
 * secondary CTA when it is a free-trial link, then one derived from the
 * enroll link (`/enroll/<id>?et=free_trial`), the same URL the live site's
 * "Free Preview" buttons use. Returns null when none exists.
 *
 * @param links - Stored CTA links from the overview module / course document
 */
export function resolvePreviewHref(links: {
  previewHref?: string;
  ctaSecondaryHref?: string;
  ctaPrimaryHref?: string;
}): string | null {
  const custom = links.previewHref?.trim();
  if (custom) return custom;

  const secondary = links.ctaSecondaryHref?.trim();
  if (secondary && /et=free_trial/i.test(secondary)) return secondary;

  const enroll = links.ctaPrimaryHref?.trim();
  if (enroll && ENROLL_RE.test(enroll)) {
    try {
      const url = new URL(enroll);
      url.searchParams.set("et", "free_trial");
      return url.toString();
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Overview video for online courses that have none of their own: the
 * "Student Review 200hr Online Yoga Teacher Training Course" film from the
 * live 200-hour online course page.
 */
export const DEFAULT_ONLINE_OVERVIEW_VIDEO =
  "https://www.youtube.com/watch?v=h02ttEW5Dbk";

/**
 * Gallery for online courses that have none of their own: the 16-image
 * course slider the live site shows under the overview of its 200-hour
 * online courses (practice-from-home photos, not course specific).
 */
export const DEFAULT_ONLINE_GALLERY_IMAGES: readonly string[] = Array.from(
  { length: 16 },
  (_, index) =>
    `https://www.nirvanayogaschoolindia.com/img/gallery/course-slider/${index + 1}.webp`,
);
