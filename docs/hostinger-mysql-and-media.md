# Hostinger: MySQL database and media storage

The Next.js app, MySQL, and media files all live on the same Hostinger account
(same File Manager). Cloudinary is not used for new uploads. No PHP,
`api.php`, or `.htaccess` media handlers are required.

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

## Media (local disk on the Node app)

Upload and delete use the Node filesystem. Public URLs are served by the Next.js
route `GET /uploads/[...path]`.

- Disk root: `MEDIA_UPLOAD_DIR` (default `<app cwd>/uploads`). Contains
  `cms/`, `pdfs/`, `videos/`.
- Public URLs: `https://<MEDIA_PUBLIC_URL>/uploads/...` — set `MEDIA_PUBLIC_URL`
  to the **main site origin** (same domain as the app), e.g.
  `https://nirvanayogaschoolrishikesh.com`.
- Runtime path: admin APIs → `src/lib/cdn/storage.ts` → `media-host.ts` →
  `local-media.ts` (Node `fs`).
- Videos and PDFs are stored unchanged (no transcoding): upload web-ready MP4s.
- Every image is stored as ≤150 KB (WebP, ≤1920 px wide; already-small JPEG/PNG/WebP
  files are kept as they are).
- Filenames include a content hash so long-lived `Cache-Control` is safe.

### Persistent directory on Hostinger Node (required in production)

Hostinger Node deploys overwrite `hbuilds/` and `public_html` on every deploy.
Do **not** store uploads inside the deploy folder.

Recommended layout (File Manager):

```text
/home/{username}/domains/{domain}/
├── hbuilds/          ← overwritten on deploy — do not put media here
├── public_html/      ← overwritten on deploy
└── uploads/          ← persistent; set MEDIA_UPLOAD_DIR to this path
    ├── cms/
    ├── pdfs/
    └── videos/
```

Example env value:

```text
MEDIA_UPLOAD_DIR=/home/USER/domains/YOURDOMAIN/uploads
MEDIA_PUBLIC_URL=https://YOURDOMAIN
```

Create the `uploads` folder in File Manager (sibling of `hbuilds`), not under
`hbuilds/current/nodejs`.

### One-time move from the old media subdomain

If files still live on a separate media subdomain / FTP account:

1. In Hostinger File Manager, open the media subdomain folder and locate its
   `uploads/` tree (`cms/`, `pdfs/`, `videos/`, …).
2. Copy (or move) those folders into the app domain’s persistent
   `MEDIA_UPLOAD_DIR` so you end up with
   `…/uploads/cms/…`, `…/uploads/pdfs/…`, etc. (do not nest an extra
   `uploads/uploads`).
3. Set `MEDIA_PUBLIC_URL` to the main site URL and redeploy / restart the Node
   app.
4. Existing DB rows that still use `https://media.…/uploads/…` will keep
   working only while that subdomain still serves those files. To point
   everything at the main site, update URLs in MySQL (e.g. replace the old
   media origin with `MEDIA_PUBLIC_URL`), or leave the media subdomain as a
   temporary redirect/static mirror until you rewrite the rows.
5. After verifying admin upload + public `/uploads/…` on the main domain, you
   can remove the unused media subdomain / FTP account.

## Environment variables (Hostinger Node app)

| Variable | Required | Purpose |
|---|---|---|
| `MYSQL_URL` | yes | MariaDB connection string |
| `MYSQL_POOL_SIZE` | no | Pool size per process (default 3) |
| `MEDIA_PUBLIC_URL` | yes | Public origin for media URLs (main site) |
| `MEDIA_UPLOAD_DIR` | production yes | Absolute path to persistent uploads folder |

FTP (`HOSTINGER_FTP_*`) is no longer used for day-to-day uploads.
