# Twisted Visage — owner administrator setup

The public site can still be opened as a static file, but the admin system requires the included Node server.

## 1. Create the owner account

```powershell
cd "C:\Users\LENOVO\Downloads\twisted.web"
node setup-admin.js
```

The script asks for the owner email and a password of at least 8 characters. Password input is masked in an interactive terminal.

It writes only a **scrypt hash**, a random salt and a random session secret to:

- `.data/admin.json`
- `.data/session-secret`

No password, hash or secret is written to `app.js`, `admin.js`, `index.html`, `dist/` or any other public file.

To replace an existing owner login:

```powershell
node setup-admin.js --force
```

Non-interactive setup is supported for deployment scripts, but shell history may record the value:

```powershell
$env:TV_ADMIN_EMAIL = "owner@example.com"
$env:TV_ADMIN_PASSWORD = "a-long-unique-password"
node setup-admin.js --force
```

The owner can also change the password later from **Admin → Settings**.

## 2. Start the site

```powershell
node server.js
```

Open:

- Public site: `http://127.0.0.1:3000/`
- Admin login: `http://127.0.0.1:3000/admin/login`
- Admin dashboard: `http://127.0.0.1:3000/admin`

Use `PORT` and `HOST` to change the binding, for example:

```powershell
$env:PORT = "8080"
node server.js
```

By default the server binds to `127.0.0.1` only. Do not expose the admin interface publicly without HTTPS.

## 3. How access is separated

- `/admin` and `/admin.html` redirect to `/admin/login` unless a valid signed session cookie exists.
- Every `/api/admin/*` request is rejected on the server without a valid session.
- Admin writes also require a same-origin request.
- The session cookie is `HttpOnly` and `SameSite=Strict`; login attempts are rate-limited.
- Public pages contain no admin navigation, admin buttons or editing controls.
- Public visitors can browse without registering or logging in.

## 4. What the admin can edit

- Portfolio: upload, edit, recategorise and delete artwork, including English and Indonesian titles and descriptions, with confirmation on delete.
- Languages: English and Bahasa Indonesia interface text, notices, form labels and empty states.
- Content: bilingual brand copy, character descriptions, service lists, fees and portfolio categories.
- Pricing: bilingual service names and all Lixue and Lilith IDR/USD rows, preserved exactly as supplied.
- Settings: public contact links and owner password.
- Preview: open the public site with saved changes.

The public header `EN` / `ID` switcher stores the visitor’s choice in `localStorage.tv_lang`. The approved Terms & Conditions document remains a separate bilingual section in the site source.

Edits are stored in `.data/content.json`. Uploaded images are stored in `assets/uploads/`. Original supplied artwork is never renamed or deleted by the admin.

## 5. Deployment notes

- Keep `.data/` private. It is listed in `.gitignore`.
- Do not commit or upload `.data/admin.json` or `.data/session-secret`.
- Rebuild the optimized public files with `python build.py` when needed.
- The static `dist/` folder is the public presentation build; the Node server supplies its editable content API.
