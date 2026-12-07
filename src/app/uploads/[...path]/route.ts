import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";

import { resolveMediaPath } from "@/lib/cdn/local-media";

export const runtime = "nodejs";

const EXT_MIME: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  avif: "image/avif",
  gif: "image/gif",
  pdf: "application/pdf",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

const KEY_RE =
  /^[a-z0-9][a-z0-9_-]*(\/[a-z0-9][a-z0-9._-]*){0,4}\.([a-z0-9]{2,5})$/;

type RouteContext = { params: Promise<{ path: string[] }> };

/**
 * Streams a file from `MEDIA_UPLOAD_DIR` at `/uploads/<key>`.
 *
 * @param _request - Incoming request
 * @param context - Catch-all path segments under `/uploads`
 */
export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  const segments = (await context.params).path;
  const key = segments.map((part) => decodeURIComponent(part)).join("/");
  const match = KEY_RE.exec(key.toLowerCase());
  if (!match || key.includes("..") || key !== key.toLowerCase()) {
    return new Response("Not found", { status: 404 });
  }
  if (!EXT_MIME[match[2]]) {
    return new Response("Not found", { status: 404 });
  }

  let absolute: string;
  try {
    absolute = resolveMediaPath(key);
  } catch {
    return new Response("Not found", { status: 404 });
  }

  try {
    const info = await stat(absolute);
    if (!info.isFile()) {
      return new Response("Not found", { status: 404 });
    }
    const stream = createReadStream(absolute);
    return new Response(Readable.toWeb(stream) as ReadableStream, {
      status: 200,
      headers: {
        "Content-Type": EXT_MIME[match[2]],
        "Content-Length": String(info.size),
        // Keys are content-hashed; safe to cache forever at the edge/browser.
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new Response("Not found", { status: 404 });
    }
    throw error;
  }
}
