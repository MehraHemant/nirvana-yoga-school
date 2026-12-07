import "server-only";

import { after } from "next/server";
import sharp from "sharp";
import { db } from "@/lib/db";

type DimensionRow = {
  id: string;
  url: string;
  mime: string;
  width: number | null;
  height: number | null;
};

/**
 * True when a library row still needs a pixel-size lookup.
 *
 * @param row - Media row about to be shown
 */
function needsImageDimensions(row: DimensionRow): boolean {
  return (
    row.mime.startsWith("image/") &&
    Boolean(row.url) &&
    (row.width == null || row.height == null)
  );
}

/**
 * Reads width/height from a publicly reachable image URL.
 *
 * @param url - Image URL
 */
async function probeImageDimensions(
  url: string,
): Promise<{ width: number; height: number } | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(15_000),
      headers: { Accept: "image/*" },
    });
    if (!res.ok) return null;
    const buffer = Buffer.from(await res.arrayBuffer());
    const meta = await sharp(buffer).metadata();
    if (!meta.width || !meta.height) return null;
    return { width: meta.width, height: meta.height };
  } catch {
    return null;
  }
}

/**
 * Looks up missing pixel sizes after the library response is sent and stores
 * them on `media_assets`. The current response keeps stored dimensions so
 * Square / Portrait / Landscape tags stay available without waiting on probes.
 *
 * @param rows - Media rows included in the response
 */
export function scheduleMissingImageDimensionFill<T extends DimensionRow>(
  rows: T[],
): void {
  if (!rows.some(needsImageDimensions)) return;
  after(() => {
    void fillMissingImageDimensions(rows).catch(() => undefined);
  });
}

/**
 * Fills missing pixel size for the current library page by probing the
 * public image URL and stores it on `media_assets`.
 *
 * @param rows - Media rows about to be shown
 */
export async function fillMissingImageDimensions<T extends DimensionRow>(
  rows: T[],
): Promise<T[]> {
  const missing = rows.filter(needsImageDimensions);
  if (missing.length === 0) return rows;

  const updates: Array<{ id: string; width: number; height: number }> = [];
  for (const row of missing) {
    const size = await probeImageDimensions(row.url);
    if (!size) continue;
    updates.push({ id: row.id, width: size.width, height: size.height });
  }
  if (updates.length === 0) return rows;

  try {
    for (const item of updates) {
      await db.$executeRawUnsafe(
        `UPDATE "media_assets"
         SET "width" = ?, "height" = ?
         WHERE "id" = ?
           AND ("width" IS NULL OR "height" IS NULL)`,
        item.width,
        item.height,
        item.id,
      );
    }
  } catch {
    // Keep the looked-up sizes in this response even if the write fails.
  }

  const byId = new Map(updates.map((item) => [item.id, item]));
  return rows.map((row) => {
    const size = byId.get(row.id);
    if (!size) return row;
    return { ...row, width: size.width, height: size.height };
  });
}
