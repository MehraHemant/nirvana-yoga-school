import "server-only";

import { Client } from "basic-ftp";
import { lookup } from "node:dns/promises";
import { Readable } from "node:stream";

/**
 * FTPS access to the Hostinger media subdomain (FTP account root = media folder).
 * Mirrors the TLS resolve pattern from `scripts/deploy-media-host.mts`:
 * connect to the host's IPv4 address with `servername` set to the cert name.
 */

type FtpEnv = {
  host: string;
  user: string;
  password: string;
  tlsName: string;
};

/** Reads required FTP env vars, or null if incomplete. */
function ftpEnv(): FtpEnv | null {
  const host = process.env.HOSTINGER_FTP_HOST?.trim();
  const user = process.env.HOSTINGER_FTP_USER?.trim();
  const password = process.env.HOSTINGER_FTP_PASSWORD?.trim();
  if (!host || !user || !password) return null;
  return {
    host,
    user,
    password,
    tlsName: process.env.HOSTINGER_FTP_TLS_NAME?.trim() || "server.hstgr.io",
  };
}

/** Whether FTPS credentials for the media host are set. */
export function isFtpMediaConfigured(): boolean {
  return ftpEnv() !== null;
}

/**
 * Maps basic-ftp failures to safe, actionable messages (no credentials).
 *
 * @param error - Thrown FTP / network error
 */
function ftpErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();
  if (
    lower.includes("530") ||
    lower.includes("login") ||
    lower.includes("auth") ||
    lower.includes("user cannot login")
  ) {
    return (
      "FTPS login failed. Check HOSTINGER_FTP_USER / HOSTINGER_FTP_PASSWORD " +
      "(escape $ as \\$ in local .env — Next.js expands unescaped $)."
    );
  }
  if (
    lower.includes("timeout") ||
    lower.includes("timed out") ||
    lower.includes("econnrefused") ||
    lower.includes("enotfound") ||
    lower.includes("getaddrinfo")
  ) {
    return "FTPS connection failed. Check HOSTINGER_FTP_HOST and network access.";
  }
  if (lower.includes("certificate") || lower.includes("ssl") || lower.includes("tls")) {
    return (
      "FTPS TLS failed. Set HOSTINGER_FTP_TLS_NAME to the cert hostname " +
      "(usually server.hstgr.io)."
    );
  }
  // Never echo credentials; keep a short, safe hint for the admin UI.
  const scrubbed = raw
    .replace(envPasswordPattern(), "[redacted]")
    .replace(/\bpass(word)?[=:]\S+/gi, "password=[redacted]");
  return `FTPS error: ${scrubbed.slice(0, 180)}`;
}

/** Builds a regex for the configured FTP password, if present. */
function envPasswordPattern(): RegExp {
  const password = process.env.HOSTINGER_FTP_PASSWORD?.trim();
  if (!password || password.length < 4) return /(?!)/; // match nothing
  return new RegExp(
    password.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    "g",
  );
}

/**
 * Opens an FTPS session, runs `fn`, then closes.
 *
 * @param fn - Work against the connected client
 */
async function withFtpClient<T>(fn: (client: Client) => Promise<T>): Promise<T> {
  const env = ftpEnv();
  if (!env) throw new Error("Hostinger FTP is not configured");

  const { address } = await lookup(env.host, { family: 4 });
  const client = new Client(60_000);
  try {
    try {
      await client.access({
        host: address,
        user: env.user,
        password: env.password,
        secure: true,
        secureOptions: { servername: env.tlsName },
      });
    } catch (error) {
      throw new Error(ftpErrorMessage(error));
    }
    return await fn(client);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.startsWith("FTPS ") ||
        error.message.startsWith("Hostinger FTP"))
    ) {
      throw error;
    }
    throw new Error(ftpErrorMessage(error));
  } finally {
    client.close();
  }
}

/**
 * Uploads bytes to `uploads/<key>` on the media FTP account.
 *
 * @param key - Path under `uploads/` (no leading slash)
 * @param buffer - File bytes
 */
export async function ftpPutUpload(
  key: string,
  buffer: Buffer,
): Promise<void> {
  const slash = key.lastIndexOf("/");
  const dir = slash >= 0 ? `uploads/${key.slice(0, slash)}` : "uploads";
  const filename = slash >= 0 ? key.slice(slash + 1) : key;
  await withFtpClient(async (client) => {
    // ensureDir creates the path and CDs into it.
    await client.ensureDir(dir);
    await client.uploadFrom(Readable.from(buffer), filename);
  });
}

/**
 * Deletes `uploads/<key>` on the media FTP account. Missing files are ignored.
 *
 * @param key - Path under `uploads/`
 */
export async function ftpDeleteUpload(key: string): Promise<void> {
  const remote = `uploads/${key}`;
  await withFtpClient(async (client) => {
    try {
      await client.remove(remote);
    } catch {
      // Missing file is not an error (matches former PHP api.php behavior).
    }
  });
}
