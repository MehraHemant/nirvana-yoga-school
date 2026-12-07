/**
 * Pulls overview media and free-preview links for online courses from the
 * live site (www.nirvanayogaschoolindia.com) into the CMS.
 *
 * For each online course page in the database it reads the matching live page and:
 *   1. overview video: the YouTube embed in the live "Overview" block,
 *   2. gallery images: the course image slider under the live overview, or
 *      the shared online-course slider when the live page has none (stored
 *      as overview image rows; the page shows them as a separate gallery
 *      strip under the overview),
 *   3. preview link: the live "Free Preview" URL (`/enroll/<id>?et=free_trial`),
 *      written to the course document's secondary CTA and the hero CTA.
 *
 * Existing admin edits are kept: overview media is replaced only when it is
 * empty or still the importer's default (the single course image), and the
 * preview link only when the stored one is not already a free-trial link.
 * Pass --force to overwrite both.
 * Images keep their live-site URLs.
 *
 *   npm run db:sync:online-media -- --dry-run         # report only
 *   npm run db:sync:online-media                      # write
 *   npm run db:sync:online-media -- --slug online-25-hour-meditation-course
 *   npm run db:sync:online-media -- --force           # overwrite admin edits
 */
import * as cheerio from "cheerio";
import { DEFAULT_ONLINE_GALLERY_IMAGES } from "../src/components/online/utils";
import type {
  OnlineCourseDocument,
  OverviewMediaItem,
  PageModulesDocument,
} from "../src/content/types";
import { db } from "../src/lib/db/node";
import { LIVE_SITE } from "../src/lib/live-site";
import { parseYouTubeId, youTubeWatchUrl } from "../src/lib/youtube";

const USER_AGENT =
  "Mozilla/5.0 (compatible; NirvanaYogaSchoolCMS/1.0; +https://www.nirvanayogaschoolindia.com)";

const DRY_RUN = process.argv.includes("--dry-run");
const FORCE = process.argv.includes("--force");

/** Reads `--flag value` from argv. */
function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

/**
 * Absolute live-site URL for a root-relative or absolute href. Spaces in
 * filenames ("100-hour yinyoga.webp") are percent-encoded.
 *
 * @param href - Raw href / src
 */
function absolutize(href: string | undefined): string {
  const trimmed = href?.trim() ?? "";
  if (!trimmed || trimmed.startsWith("data:")) return "";
  try {
    return encodeURI(decodeURI(new URL(trimmed, `${LIVE_SITE}/`).toString()));
  } catch {
    return "";
  }
}

/**
 * Fetch a live page; null on 404.
 *
 * @param url - Absolute URL
 */
async function fetchHtml(url: string): Promise<string | null> {
  const response = await fetch(url, {
    headers: { "user-agent": USER_AGENT, accept: "text/html" },
    redirect: "follow",
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.text();
}

type LiveMedia = {
  videoIds: string[];
  galleryImages: string[];
  previewHref: string;
};

/**
 * Extract overview video, gallery images, hero image and free-preview link.
 *
 * @param html - Live course page HTML
 */
function extractLiveMedia(html: string): LiveMedia {
  const $ = cheerio.load(html);

  const videoIds = new Set<string>();
  $("iframe").each((_, el) => {
    const src = $(el).attr("src") || $(el).attr("data-src") || "";
    if (!/youtube(-nocookie)?\.com|youtu\.be/i.test(src)) return;
    const id = parseYouTubeId(absolutize(src));
    if (id) videoIds.add(id);
  });

  const galleryImages = new Set<string>();
  $(".slider img, .yogahall img").each((_, el) => {
    const url = absolutize($(el).attr("src") || $(el).attr("data-src"));
    if (url) galleryImages.add(url);
  });

  let previewHref = "";
  $("a[href]").each((_, el) => {
    if (previewHref) return;
    const href = $(el).attr("href") ?? "";
    if (/\/enroll\/\d+/.test(href) && /et=free_trial/i.test(href)) {
      previewHref = href.trim();
    }
  });

  return {
    videoIds: [...videoIds],
    galleryImages: [...galleryImages],
    previewHref,
  };
}

/**
 * Overview media rows: the video first, then the gallery images (the shared
 * slider when the live page has none).
 *
 * @param media - Extracted live media
 * @param title - Course title for alt text
 */
function buildOverviewMedia(
  media: LiveMedia,
  title: string,
): OverviewMediaItem[] {
  const items: OverviewMediaItem[] = media.videoIds.slice(0, 1).map((id) => ({
    type: "video",
    url: youTubeWatchUrl(id),
    title,
  }));
  const gallery =
    media.galleryImages.length > 0
      ? media.galleryImages
      : DEFAULT_ONLINE_GALLERY_IMAGES;
  for (const url of gallery) {
    items.push({
      type: "image",
      url,
      alt: title,
      clickAction: "fullscreen",
    });
  }
  return items;
}

/**
 * True when overview media is empty or still the importer's default
 * (one image equal to the course image), so it is safe to replace.
 *
 * @param items - Stored overview media
 * @param courseImage - Course document image
 */
function isDefaultOverviewMedia(
  items: OverviewMediaItem[],
  courseImage: string,
): boolean {
  if (items.length === 0) return true;
  return (
    items.length === 1 &&
    items[0]?.type === "image" &&
    (!items[0].url?.trim() || items[0].url === courseImage)
  );
}

type Row = { slug: string; result: string };

async function main() {
  if (!process.env.MYSQL_URL?.trim()) {
    throw new Error("MYSQL_URL is required.");
  }

  const onlySlug = arg("slug");
  const pages = await db.page.findMany({
    where: { type: "online", ...(onlySlug ? { slug: onlySlug } : {}) },
    include: { courseDoc: true },
  });
  console.log(
    `${DRY_RUN ? "[dry run] " : ""}${pages.length} online course page(s)`,
  );

  const report: Row[] = [];

  for (const page of pages) {
    const slug = page.slug;
    try {
      const html = await fetchHtml(`${LIVE_SITE}/${slug}`);
      if (!html) {
        report.push({ slug, result: "skipped (no live page)" });
        continue;
      }
      const live = extractLiveMedia(html);
      const document = page.courseDoc?.document as
        | OnlineCourseDocument
        | undefined;
      const modules = page.pageModules as PageModulesDocument | null;
      const title = document?.title || page.title || slug;
      const changes: string[] = [];

      // 1–2. Overview media
      const nextModules = modules ? structuredClone(modules) : null;
      const overviewItems = buildOverviewMedia(live, title);
      if (nextModules && overviewItems.length > 0) {
        const current = nextModules.overview.media?.items ?? [];
        if (FORCE || isDefaultOverviewMedia(current, document?.image ?? "")) {
          nextModules.overview.media = {
            mode: live.videoIds.length > 0 ? "video" : "carousel",
            items: overviewItems,
          };
          const videos = overviewItems.filter((i) => i.type === "video").length;
          changes.push(
            `overview media (${videos} video, ${overviewItems.length - videos} image)`,
          );
        }
      }

      // 3. Free-preview link
      const nextDocument = document ? structuredClone(document) : null;
      if (live.previewHref) {
        const needs = (href: string | undefined) =>
          FORCE || !/et=free_trial/i.test(href ?? "");
        if (nextDocument && needs(nextDocument.ctaSecondaryHref)) {
          nextDocument.ctaSecondary = "Free Preview";
          nextDocument.ctaSecondaryHref = live.previewHref;
          changes.push("course preview link");
        }
        const hero = nextModules?.hero;
        if (
          hero &&
          "ctaSecondaryHref" in hero &&
          needs(hero.ctaSecondaryHref)
        ) {
          hero.ctaSecondary = "Free Preview";
          hero.ctaSecondaryHref = live.previewHref;
          changes.push("hero preview link");
        }
      }

      if (changes.length === 0) {
        report.push({ slug, result: "unchanged" });
        continue;
      }

      if (!DRY_RUN) {
        if (nextModules && changes.some((c) => /overview|hero/.test(c))) {
          await db.page.update({
            where: { id: page.id },
            data: { pageModules: nextModules },
          });
        }
        if (nextDocument && changes.includes("course preview link")) {
          await db.courseDocument.update({
            where: { pageId: page.id },
            data: { document: nextDocument },
          });
        }
      }
      report.push({ slug, result: changes.join(", ") });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      report.push({ slug, result: `FAILED: ${message}` });
    }
  }

  console.log("");
  for (const row of report) console.log(`  ${row.slug}: ${row.result}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
