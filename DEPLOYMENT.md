# Twisted Visage - Official deployment notes

This project is a **Node.js app** (zero npm dependencies) that serves:
- Public website (static pages + runtime content)
- Private admin dashboard (`/admin/login`)
- Protected admin API (`/api/admin/*`)
- Public commission reference upload endpoint (`/api/references`, validated)
- Uploaded portfolio artwork (`/assets/uploads/`) and private client reference files (`.data/references/`)

## Do not deploy as static-only
Do **not** deploy to a static-only host for the admin/API. The admin, login, content save, uploads, and reference inbox require `node server.js`.

## What must persist
These paths must survive restarts/redeploys:
- `.data/admin.json` (owner admin hash only)
- `.data/session-secret` (session signing secret)
- `.data/content.json` (saved website content/prices/portfolio text)
- `.data/references.json` (reference submission metadata)
- `.data/references/` (private client reference image files - NOT public)
- `assets/uploads/` (portfolio artwork uploaded from admin)

If your host uses an ephemeral filesystem, mount persistent storage and set:
- `TV_DATA_DIR=/persistent/path/data`
- `TV_UPLOAD_DIR=/persistent/path/uploads`
- `TV_REFS_DIR=/persistent/path/references` (optional; defaults to `<TV_DATA_DIR>/references`)

## Environment
- `PORT` - provided by host (server binds `0.0.0.0` when PORT is set)
- `HOST` - optional override
- `FORCE_SECURE_COOKIE=1` - optional; secure cookies are also enabled automatically behind HTTPS (`x-forwarded-proto: https`)
- `TV_MAX_UPLOAD_MB` - max size per image in MB (default 15). Keep realistic for your host/proxy limits.

## Before publishing (required)
1. Rotate the owner admin password to a new strong password (do not reuse development passwords).
   - Run `npm run setup-admin -- --force` (or `node setup-admin.js --force`) with the owner email.
2. Confirm HTTPS is active.
3. Confirm `.data/` is not public and not committed.
4. Back up `.data/` and `assets/uploads/`.

## Start command
- Build (optional, regenerates dist): `npm run build:dist` (run by hand; needs Python and Pillow)
- Start: `npm start` (or `node server.js`)

## Security notes
- Client reference files are stored outside public static routes and served only via authenticated admin API.
- Portfolio uploads are streamed multipart files validated server-side (MIME, extension, image signature and safe filename) with no application size or count cap.
- Client reference uploads keep the validated image cap controlled by `TV_MAX_UPLOAD_MB` (default 15 MB).
- Do not commit `.data/`, secrets, or client reference files.
