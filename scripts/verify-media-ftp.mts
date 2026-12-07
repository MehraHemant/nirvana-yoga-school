/**
 * Verifies Hostinger FTPS credentials and ensures `uploads/` exists on the
 * media subdomain. Upload/delete is done by the Next.js app (`ftp-media.ts`);
 * no PHP or .htaccess is deployed.
 *
 * Run: npm run media:verify-ftp
 */
import { Client } from "basic-ftp";
import { lookup } from "node:dns/promises";

const env = process.env;
const host = env.HOSTINGER_FTP_HOST?.trim();
const user = env.HOSTINGER_FTP_USER?.trim();
const password = env.HOSTINGER_FTP_PASSWORD?.trim();
const publicBase = (env.MEDIA_PUBLIC_URL ?? "").replace(/\/$/, "");
const tlsName = env.HOSTINGER_FTP_TLS_NAME?.trim() || "server.hstgr.io";

if (!publicBase) throw new Error("MEDIA_PUBLIC_URL is not set");
for (const [key, value] of [
  ["HOSTINGER_FTP_HOST", host],
  ["HOSTINGER_FTP_USER", user],
  ["HOSTINGER_FTP_PASSWORD", password],
] as const) {
  if (!value) throw new Error(`${key} is not set`);
}

const { address } = await lookup(host!, { family: 4 });
const client = new Client(60_000);
try {
  await client.access({
    host: address,
    user: user!,
    password: password!,
    secure: true,
    secureOptions: { servername: tlsName },
  });
  await client.ensureDir("uploads");
  console.log(`FTPS OK → ${publicBase}/uploads/`);
} finally {
  client.close();
}
