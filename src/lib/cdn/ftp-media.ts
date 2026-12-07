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
    await client.access({
      host: address,
      user: env.user,
      password: env.password,
      secure: true,
      secureOptions: { servername: env.tlsName },
    });
    return await fn(client);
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
