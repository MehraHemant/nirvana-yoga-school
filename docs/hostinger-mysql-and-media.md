# Hostinger: MySQL database and media storage

The Next.js app and MySQL live on Hostinger. Media files live on the **media
subdomain** file manager and are reached by public URL. Cloudinary is not used
for new uploads. No PHP, `api.php`, or `.htaccess` media handlers are required.

## Database (MariaDB)

- `MYSQL_URL` — `mysql://user:pass@host:3306/db`; percent-encode special
  characters in the password (`$` → `%24`).
- Hostinger → Databases → Remote MySQL must allow the app host (or "Any Host"
  if the app connects remotely).
- `MYSQL_POOL_SIZE` (default 3) — Hostinger allows 50 connections per user.
- Every connection runs with `ANSI_QUOTES,PIPES_AS_CONCAT` and UTC, so SQL in the
  app quotes identifiers with `"..."`. All tables use `utf8mb4_bin`
  (case-sensitive, like Postgres).
- Schema: `scripts/sql-mysql/0001_init.sql`.

### Postgres habits that do not work here

| Postgres | Use |
|---|---|
| `ON CONFLICT ... DO UPDATE` | `ON DUPLICATE KEY UPDATE col = VALUES(col)` |
| `ON CONFLICT DO NOTHING` | `INSERT IGNORE` |
| `RETURNING` | a second `SELECT` |
| `= ANY($1)` | `IN (?)` with an array value |
| `COUNT(*) FILTER (WHERE ...)` | `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` |
| `col->>'k'` | `JSON_VALUE(col, '$.k')` |
| `ILIKE` | `LOWER(col) LIKE LOWER(?)` |
| booleans | `TINYINT(1)`: read with `sqlBool()` |
| JSON columns | stored as text: read with `parseJson()` |

## Media (remote URL + FTPS)

The Next app does **not** store or serve media from local disk. Public URLs
point at the media subdomain; upload/delete go over FTPS into that account's
`uploads/` tree.

- Public files: `https://<MEDIA_PUBLIC_URL>/uploads/...` (e.g.
  `https://media.nirvanayogaschoolrishikesh.com/uploads/...`).
- The FTP account root is the media subdomain folder.
- Runtime path: admin APIs → `src/lib/cdn/storage.ts` → `media-host.ts` →
  `ftp-media.ts` (`basic-ftp` + `HOSTINGER_FTP_*`).
- Optional setup check: `npm run media:verify-ftp` (credentials + ensure
  `uploads/` exists). It does not deploy any server-side scripts.
- Videos and PDFs are stored unchanged (no transcoding): upload web-ready MP4s.
- Every image is stored as ≤150 KB (WebP, ≤1920 px wide; already-small JPEG/PNG/WebP
  files are kept as they are).
- Filenames include a content hash so long-lived CDN/`Cache-Control` is safe.

Keep existing files under the media subdomain `uploads/` (`cms/`, `pdfs/`,
`videos/`). Delete leftover `api.php` / `_config.php` / `.htaccess` on that
host if they are still present — the app does not use them.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `MYSQL_URL` | yes | MariaDB connection string |
| `MYSQL_POOL_SIZE` | no | Pool size per process (default 3) |
| `MEDIA_PUBLIC_URL` | yes | Public origin for media URLs (media subdomain) |
| `HOSTINGER_FTP_HOST` | yes (uploads) | FTPS host for the media account |
| `HOSTINGER_FTP_USER` | yes (uploads) | FTPS username |
| `HOSTINGER_FTP_PASSWORD` | yes (uploads) | FTPS password. In local `.env`, escape `$` as `\$` (Next.js expands `$…`). In the Hostinger panel, paste the password unchanged. |
| `HOSTINGER_FTP_TLS_NAME` | no | TLS SNI / cert name (default `server.hstgr.io`) |

`MEDIA_UPLOAD_DIR` is not used. Do not point day-to-day media at the Node app
filesystem or `GET /uploads/[...path]`.
