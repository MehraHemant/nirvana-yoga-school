/**
 * Verifies Hostinger FTPS credentials the same way Next.js loads `.env`
 * (`@next/env`, which expands `$VAR` / `$1abc…`), then ensures `uploads/`
 * exists on the media subdomain.
 *
 * Run: npm run media:verify-ftp
 *
 * If login fails locally but the Hostinger panel password is correct, escape
 * `$` in `.env` as `\$` (e.g. `HOSTINGER_FTP_PASSWORD="\$abc..."`).
 */
import { Client } from "basic-ftp";
import { createRequire } from "node:module";
import { lookup } from "node:dns/promises";

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env") as {
  loadEnvConfig: (dir: string) => unknown;
};

// Match Next.js / `next dev` env loading (including `$` / `\$` handling).
// Do not use `tsx --env-file=.env` for this script: Node keeps the backslash
// in `\$`, while Next resolves it to a literal `$`.
for (const key of [
  "MEDIA_PUBLIC_URL",
  "HOSTINGER_FTP_HOST",
  "HOSTINGER_FTP_USER",
  "HOSTINGER_FTP_PASSWORD",
  "HOSTINGER_FTP_TLS_NAME",
]) {
  delete process.env[key];
}
loadEnvConfig(process.cwd());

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
  try {
    await client.access({
      host: address,
      user: user!,
      password: password!,
      secure: true,
      secureOptions: { servername: tlsName },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `FTPS login failed (${message}). ` +
        "If HOSTINGER_FTP_PASSWORD contains $, write it as \\$ in .env " +
        "(Next.js expands unescaped $). Prefer setting the password in the " +
        "Hostinger panel without dotenv expansion.",
    );
  }
  await client.ensureDir("uploads");
  console.log(`FTPS OK → ${publicBase}/uploads/`);
} finally {
  client.close();
}
