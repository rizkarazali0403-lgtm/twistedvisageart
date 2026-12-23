/* ============================================================
   TWISTED VISAGE local application server
   Zero dependencies. Serves the public site, protects the admin
   interface, and stores editable content outside the web root.
   ============================================================ */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const fsp = fs.promises;

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
const DATA_DIR = process.env.TV_DATA_DIR ? path.resolve(process.env.TV_DATA_DIR) : path.join(ROOT, '.data');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const SECRET_FILE = path.join(DATA_DIR, 'session-secret');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');
const UPLOAD_DIR = process.env.TV_UPLOAD_DIR ? path.resolve(process.env.TV_UPLOAD_DIR) : path.join(ROOT, 'assets', 'uploads');
const REFS_DIR = process.env.TV_REFS_DIR ? path.resolve(process.env.TV_REFS_DIR) : path.join(DATA_DIR, 'references');
const REFS_META_FILE = path.join(DATA_DIR, 'references.json');
const DEFAULT_CONTENT = require('./content-defaults.js');

const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 };
const SESSION_MS = 8 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;
// Client reference submissions keep their existing configurable cap.
// Portfolio artwork uploads have no application-level size or count limit.
const MAX_REFERENCE_UPLOAD_BYTES = Math.max(1024 * 1024, Number(process.env.TV_MAX_UPLOAD_MB || 15) * 1024 * 1024);
const MAX_REFERENCE_FILES = 30;
const MULTIPART_HEADER_LIMIT = 64 * 1024;
const MULTIPART_FIELD_LIMIT = 64 * 1024;

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
fs.mkdirSync(REFS_DIR, { recursive: true });
// Optional persistent mount hint: keep uploads under a stable path when deploying.
const PERSISTENT_NOTE = process.env.TV_DATA_DIR || process.env.TV_UPLOAD_DIR ? 'using configured persistent paths' : 'using local project paths';
if (!fs.existsSync(SECRET_FILE)) {
  fs.writeFileSync(SECRET_FILE, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
}
let SESSION_SECRET = Buffer.from(fs.readFileSync(SECRET_FILE, 'utf8').trim(), 'hex');
if (SESSION_SECRET.length < 32) {
  SESSION_SECRET = crypto.randomBytes(32);
  fs.writeFileSync(SECRET_FILE, SESSION_SECRET.toString('hex'), { mode: 0o600 });
}

const sessions = new Map();
const revoked = new Set();
const loginAttempts = new Map();

function clone(value) { return JSON.parse(JSON.stringify(value)); }
function safeText(value, max = 200) {
  if (value === undefined || value === null) return '';
  return String(value).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
}
function slug(value, fallback) {
  const base = safeText(value, 120).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return base || fallback;
}
function safeAssetPath(value) {
  const raw = String(value || '').replace(/\\/g, '/').replace(/^\/+/, '').trim();
  if (!raw) return '';
  if (raw.includes('..') || raw.includes('://') || raw.startsWith('//')) return '';
  if (/^assets\/[a-z0-9/_ .()\-]+\.(png|jpe?g|webp|gif)$/i.test(raw)) return raw;
  return '';
}
function safeUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:' || url.protocol === 'http:' || url.protocol === 'mailto:') return raw;
  } catch (_) { /* ignore */ }
  return '';
}
function safeEmail(value) {
  const raw = safeText(value, 160).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? raw : '';
}
function isTrue(value) { return value === true || value === 'true' || value === 1; }

function pickString(source, key, fallback, max) {
  const value = source && source[key] !== undefined ? source[key] : fallback;
  return safeText(value, max || 200);
}

/* A localized value accepts either { en, id } or a plain string, which keeps
   older saved content readable. Plain strings fall back to the shipped
   Bahasa Indonesia default when one exists. */
function pickLocalized(source, fallback, max) {
  const raw = source && typeof source === 'object' ? source : { en: source, id: undefined };
  const base = fallback && typeof fallback === 'object' ? fallback : { en: fallback, id: fallback };
  return {
    en: pickString(raw, 'en', base.en, max || 200),
    id: pickString(raw, 'id', base.id || base.en, max || 200)
  };
}

function pickLocalizedList(source, key, fallback, maxItems, maxLength) {
  const value = source && Array.isArray(source[key]) ? source[key] : fallback;
  return value.slice(0, maxItems)
    .map(item => pickLocalized(item, '', maxLength))
    .filter(item => item.en || item.id);
}

function normalizeContent(raw) {
  const base = clone(DEFAULT_CONTENT);
  const src = raw && typeof raw === 'object' ? raw : {};
  const out = {
    version: 2,
    languages: ['en', 'id'],
    ui: { en: {}, id: {} },
    contact: { email: '', instagram: '', tiktok: '' },
    commission: { status: 'open', turnaround: { en: '', id: '' } },
    copy: { lixue: {}, lilith: {} },
    services: { lixue: [], lilith: [] },
    otherServices: { lixue: [], lilith: [] },
    workGroups: [],
    works: [],
    characters: [],
    prices: {},
    fees: []
  };

  ['en', 'id'].forEach(lang => {
    const section = src.ui && src.ui[lang] && typeof src.ui[lang] === 'object' ? src.ui[lang] : {};
    const defaults = base.ui[lang] || {};
    out.ui[lang] = {};
    Object.keys(defaults).forEach(key => {
      out.ui[lang][key] = pickString(section, key, defaults[key], 500);
    });
  });

  const contactSrc = src.contact && typeof src.contact === 'object' ? src.contact : {};
  out.contact.email = safeEmail(contactSrc.email || base.contact.email);
  out.contact.instagram = safeUrl(contactSrc.instagram || base.contact.instagram);
  out.contact.tiktok = safeUrl(contactSrc.tiktok || base.contact.tiktok);

  const commissionSrc = src.commission && typeof src.commission === 'object' ? src.commission : {};
  const status = safeText(commissionSrc.status, 20).toLowerCase();
  out.commission.status = ['open', 'limited', 'closed'].includes(status)
    ? status
    : (base.commission && base.commission.status) || 'open';
  out.commission.turnaround = pickLocalized(
    commissionSrc.turnaround,
    (base.commission && base.commission.turnaround) || { en: '', id: '' },
    500
  );

  ['lixue', 'lilith'].forEach(persona => {
    const c = src.copy && src.copy[persona] && typeof src.copy[persona] === 'object' ? src.copy[persona] : {};
    const b = base.copy[persona];
    out.copy[persona] = {};
    Object.keys(b).forEach(key => {
      out.copy[persona][key] = pickLocalized(c[key], b[key], key === 'lead' || key === 'note' ? 700 : 160);
    });
    out.services[persona] = pickLocalizedList(src.services, persona, base.services[persona], 30, 120);
    out.otherServices[persona] = pickLocalizedList(src.otherServices, persona, base.otherServices[persona], 30, 140);
  });

  const groupSrc = Array.isArray(src.workGroups) ? src.workGroups : base.workGroups;
  out.workGroups = groupSrc.slice(0, 6).map(g => {
    const persona = g && g.persona === 'lilith' ? 'lilith' : 'lixue';
    const items = Array.isArray(g && g.items) ? g.items : [];
    const fallback = base.workGroups.find(group => group.persona === persona) || base.workGroups[0];
    return {
      persona,
      title: pickLocalized(g && g.title, fallback.title, 160),
      items: items.slice(0, 30).map(item => ({
        id: slug(item && item.id, 'category'),
        label: pickLocalized(item && item.label, 'Unnamed category', 120)
      })).filter(item => item.id && (item.label.en || item.label.id))
    };
  }).filter(g => g.items.length);
  ['lixue', 'lilith'].forEach(persona => {
    if (!out.workGroups.some(g => g.persona === persona)) {
      out.workGroups.push(clone(base.workGroups.find(g => g.persona === persona)));
    }
  });

  const worksSrc = Array.isArray(src.works) ? src.works : base.works;
  const usedIds = new Set();
  out.works = worksSrc.map((w, index) => {
    const persona = w && w.persona === 'lilith' ? 'lilith' : 'lixue';
    const img = safeAssetPath(w && w.img);
    if (!img) return null;
    const group = out.workGroups.find(g => g.persona === persona) || out.workGroups[0];
    const wantedCategory = slug(w && w.category, 'other');
    const category = group.items.find(item => item.id === wantedCategory) || group.items[group.items.length - 1];
    let id = slug(w && w.id, `work-${index + 1}`);
    while (usedIds.has(id)) id = `${id}-${index + 1}`;
    usedIds.add(id);
    return {
      id,
      title: pickLocalized(w && w.title, 'Untitled work', 160),
      file: pickString(w, 'file', path.basename(img), 180),
      group: persona,
      category: category.id,
      label: category.label,
      persona,
      img,
      detail: pickLocalized(w && w.detail, '', 800),
      review: isTrue(w && w.review)
    };
  }).filter(Boolean);

  const charSrc = Array.isArray(src.characters) ? src.characters : base.characters;
  const usedCharIds = new Set();
  out.characters = charSrc.slice(0, 30).map((c, index) => {
    let id = slug(c && c.id, `character-${index + 1}`);
    while (usedCharIds.has(id)) id = `${id}-${index + 1}`;
    usedCharIds.add(id);
    const fallback = base.characters.find(item => item.id === id) || base.characters[index] || {};
    return {
      id,
      title: pickString(c, 'title', fallback.title || 'Character', 120),
      label: pickLocalized(c && c.label, fallback.label || '', 120),
      description: pickLocalized(c && c.description, fallback.description || '', 700),
      persona: c && c.persona === 'lilith' ? 'lilith' : 'lixue',
      img: safeAssetPath(c && c.img)
    };
  });

  ['lixue', 'lilith'].forEach(persona => {
    const groups = src.prices && Array.isArray(src.prices[persona]) ? src.prices[persona] : base.prices[persona];
    out.prices[persona] = groups.slice(0, 30).map(g => ({
      title: pickLocalized(g && g.title, 'Service', 140),
      active: !(g && g.active === false),
      rows: (Array.isArray(g && g.rows) ? g.rows : []).slice(0, 60).map(r => {
        const row = Array.isArray(r) ? { type: r[0], idr: r[1], usd: r[2] } : (r || {});
        return {
          type: pickLocalized(row.type, '', 140),
          idr: pickString(row, 'idr', '', 80),
          usd: pickString(row, 'usd', '', 80),
          active: !(row && row.active === false)
        };
      }).filter(r => r.type.en || r.type.id || r.idr || r.usd)
    })).filter(g => g.rows.length);
  });

  const feeSrc = Array.isArray(src.fees) ? src.fees : base.fees;
  out.fees = feeSrc.slice(0, 30).map(f => ({
    title: pickLocalized(f && f.title, '', 140),
    text: pickLocalized(f && f.text, '', 400)
  })).filter(f => f.title.en || f.title.id || f.text.en || f.text.id);

  return out;
}

function readContent() {
  try {
    return normalizeContent(JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8')));
  } catch (_) {
    return normalizeContent(DEFAULT_CONTENT);
  }
}

function writeContent(content) {
  const normalized = normalizeContent(content);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(CONTENT_FILE, JSON.stringify(normalized, null, 2), 'utf8');
  return normalized;
}

function readAdmin() {
  try { return JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8')); } catch (_) { return null; }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, SCRYPT_OPTIONS);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

function verifyPassword(password, stored) {
  try {
    const [saltHex, hashHex] = String(stored).split(':');
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length, SCRYPT_OPTIONS);
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch (_) {
    return false;
  }
}

function json(res, status, data, extra = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extra
  });
  res.end(JSON.stringify(data));
}

function redirect(res, location) {
  res.writeHead(302, { Location: location, 'Cache-Control': 'no-store' });
  res.end();
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > limit) {
        const error = new Error('Request body too large.');
        error.status = 413;
        reject(error);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function writeChunk(stream, chunk) {
  if (!chunk.length) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const onError = error => { stream.off('drain', onDrain); reject(error); };
    const onDrain = () => { stream.off('error', onError); resolve(); };
    stream.once('error', onError);
    stream.once('drain', onDrain);
    if (stream.write(chunk)) {
      stream.off('error', onError);
      stream.off('drain', onDrain);
      resolve();
    }
  });
}

function finishStream(stream) {
  return new Promise((resolve, reject) => {
    const onError = error => { stream.off('finish', onFinish); reject(error); };
    const onFinish = () => { stream.off('error', onError); resolve(); };
    stream.once('error', onError);
    stream.once('finish', onFinish);
    stream.end();
  });
}

async function readBodyToFile(req) {
  const temp = path.join(DATA_DIR, `.content-${crypto.randomBytes(12).toString('hex')}.tmp`);
  const stream = fs.createWriteStream(temp, { flags: 'wx', mode: 0o600 });
  let streamError = null;
  stream.on('error', error => { streamError = error; });
  try {
    for await (const chunk of req) {
      if (streamError) throw streamError;
      await writeChunk(stream, chunk);
    }
    if (streamError) throw streamError;
    await finishStream(stream);
    return await fsp.readFile(temp, 'utf8');
  } finally {
    if (!stream.destroyed) stream.destroy();
    await fsp.unlink(temp).catch(() => {});
  }
}

function parseCookies(header) {
  const result = {};
  String(header || '').split(';').forEach(part => {
    const index = part.indexOf('=');
    if (index > -1) {
      const key = part.slice(0, index).trim();
      try { result[key] = decodeURIComponent(part.slice(index + 1).trim()); } catch (_) { /* ignore */ }
    }
  });
  return result;
}

function signSession(id, expires) {
  const payload = Buffer.from(JSON.stringify({ id, exp: expires })).toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function verifySessionToken(token) {
  try {
    const [payload, signature] = String(token || '').split('.');
    if (!payload || !signature) return null;
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.id || !data.exp || data.exp < Date.now() || revoked.has(data.id)) return null;
    return data;
  } catch (_) {
    return null;
  }
}

function sessionFromRequest(req) {
  const token = parseCookies(req.headers.cookie).tv_admin_session;
  return verifySessionToken(token);
}

function setSessionCookie(res, token, req, maxAge = SESSION_MS) {
  const secure = process.env.FORCE_SECURE_COOKIE === '1' || String(req.headers['x-forwarded-proto'] || '') === 'https';
  res.setHeader('Set-Cookie', `tv_admin_session=${encodeURIComponent(token)}; Max-Age=${Math.floor(maxAge / 1000)}; Path=/; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`);
}

function clearSessionCookie(res, req) {
  const secure = process.env.FORCE_SECURE_COOKIE === '1' || String(req.headers['x-forwarded-proto'] || '') === 'https';
  res.setHeader('Set-Cookie', `tv_admin_session=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`);
}

function isSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch (_) {
    return false;
  }
}

function clientIP(req) { return req.socket.remoteAddress || 'unknown'; }

function loginBlocked(ip) {
  const now = Date.now();
  let record = loginAttempts.get(ip);
  if (!record || now - record.started > LOGIN_WINDOW_MS) {
    record = { started: now, count: 0 };
    loginAttempts.set(ip, record);
  }
  return record.count >= MAX_LOGIN_ATTEMPTS;
}

function recordLoginFailure(ip) {
  const record = loginAttempts.get(ip) || { started: Date.now(), count: 0 };
  record.count += 1;
  loginAttempts.set(ip, record);
}

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};
const PUBLIC_FILES = new Set([
  '/index.html', '/styles.css', '/app.js', '/content-defaults.js',
  '/admin.html', '/admin.css', '/admin.js'
]);

function safeFilename(name) {
  const ext = path.extname(String(name || '')).toLowerCase();
  const base = path.basename(String(name || ''), ext).replace(/[^a-zA-Z0-9._ -]+/g, '').trim().slice(0, 80) || 'reference';
  return base + ext.toLowerCase();
}

function extForMime(mime) {
  return ({ 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif' })[mime] || '';
}
function mimeForExt(ext) {
  return ({ '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' })[String(ext || '').toLowerCase()] || '';
}

class UploadError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.publicMessage = message;
  }
}

function boundaryFromContentType(header) {
  const value = String(header || '');
  const quoted = /boundary="([^"]+)"/i.exec(value);
  const plain = /boundary=([^;]+)/i.exec(value);
  const boundary = (quoted ? quoted[1] : plain ? plain[1] : '').trim();
  return boundary && boundary.length <= 200 ? boundary : '';
}

function headerValue(headers, name) {
  const prefix = `${name.toLowerCase()}:`;
  const line = headers.find(item => item.toLowerCase().startsWith(prefix));
  return line ? line.slice(line.indexOf(':') + 1).trim() : '';
}

function decodeDispositionValue(value) {
  let decoded = String(value || '');
  try { decoded = decodeURIComponent(decoded.replace(/\+/g, ' ')); } catch (_) { /* keep literal */ }
  return decoded.replace(/\\(["\\])/g, '$1');
}

function parseDisposition(header) {
  const nameMatch = /name="((?:\\.|[^"])*)"|name=([^;]+)/i.exec(header);
  const fileMatch = /filename\*=UTF-8''([^;]+)|filename="((?:\\.|[^"])*)"|filename=([^;]+)/i.exec(header);
  const rawName = nameMatch ? (nameMatch[1] !== undefined ? nameMatch[1] : nameMatch[2]) : '';
  const rawFile = fileMatch
    ? (fileMatch[1] !== undefined ? fileMatch[1] : fileMatch[2] !== undefined ? fileMatch[2] : fileMatch[3])
    : undefined;
  return {
    name: decodeDispositionValue(rawName).trim(),
    filename: rawFile === undefined ? undefined : decodeDispositionValue(rawFile).trim()
  };
}

function matchesImageSignature(head, mime) {
  if (mime === 'image/png') {
    return head.length >= 8 && head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (mime === 'image/jpeg') return head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  if (mime === 'image/gif') {
    const magic = head.toString('ascii', 0, 6);
    return head.length >= 6 && (magic === 'GIF87a' || magic === 'GIF89a');
  }
  if (mime === 'image/webp') {
    return head.length >= 12 && head.toString('ascii', 0, 4) === 'RIFF' && head.toString('ascii', 8, 12) === 'WEBP';
  }
  return false;
}

async function receiveArtwork(req) {
  const boundary = boundaryFromContentType(req.headers['content-type']);
  if (!boundary) throw new UploadError(400, 'Invalid multipart upload request.');
  const delimiter = Buffer.from(`--${boundary}`);
  const nextDelimiter = Buffer.from(`\r\n--${boundary}`);
  const headerBreak = Buffer.from('\r\n\r\n');

  let pending = Buffer.alloc(0);
  let state = 'preamble';
  let headers = [];
  let fieldName = '';
  const fields = {};
  let file = null;
  let tempPath = '';
  let stream = null;
  let streamError = null;
  let size = 0;
  let done = false;
  let aborted = false;
  const onAbort = () => { aborted = true; };
  req.on('aborted', onAbort);

  try {
    for await (const chunk of req) {
      if (aborted) throw new UploadError(400, 'Upload was cancelled.');
      pending = Buffer.concat([pending, chunk]);
      while (true) {
        if (state === 'preamble') {
          const index = pending.indexOf(delimiter);
          if (index === -1) {
            pending = pending.subarray(Math.max(0, pending.length - (delimiter.length - 1)));
            break;
          }
          pending = pending.subarray(index + delimiter.length);
          state = 'afterBoundary';
          continue;
        }
        if (state === 'afterBoundary') {
          if (pending.length < 2) break;
          if (pending[0] === 0x2d && pending[1] === 0x2d) { done = true; pending = Buffer.alloc(0); break; }
          if (pending[0] === 0x0d && pending[1] === 0x0a) {
            pending = pending.subarray(2);
            state = 'headers';
            continue;
          }
          throw new UploadError(400, 'Invalid multipart upload format.');
        }
        if (state === 'headers') {
          const index = pending.indexOf(headerBreak);
          if (index === -1) {
            if (pending.length > MULTIPART_HEADER_LIMIT) throw new UploadError(400, 'Upload headers are too large.');
            break;
          }
          const text = pending.toString('utf8', 0, index);
          if (text.length > MULTIPART_HEADER_LIMIT) throw new UploadError(400, 'Upload headers are too large.');
          pending = pending.subarray(index + headerBreak.length);
          headers = text.split('\r\n');
          const disposition = parseDisposition(headerValue(headers, 'content-disposition'));
          fieldName = disposition.name;
          if (fieldName === 'file' && disposition.filename !== undefined) {
            if (file) throw new UploadError(400, 'Send one artwork file per upload.');
            const declaredMime = headerValue(headers, 'content-type').split(';')[0].trim().toLowerCase();
            const ext = path.extname(safeFilename(disposition.filename)).toLowerCase();
            if (!extForMime(declaredMime) || !mimeForExt(ext) || mimeForExt(ext) !== declaredMime) {
              throw new UploadError(400, 'Upload a PNG, JPEG, WebP or GIF image with a matching extension.');
            }
            file = { filename: safeFilename(disposition.filename), mime: declaredMime, ext };
            tempPath = path.join(UPLOAD_DIR, `.artwork-${crypto.randomBytes(16).toString('hex')}.tmp`);
            stream = fs.createWriteStream(tempPath, { flags: 'wx', mode: 0o600 });
            stream.on('error', error => { streamError = error; });
            state = 'file';
          } else {
            state = 'field';
          }
          continue;
        }
        if (state === 'file') {
          if (streamError) throw streamError;
          const index = pending.indexOf(nextDelimiter);
          if (index !== -1) {
            await writeChunk(stream, pending.subarray(0, index));
            size += index;
            pending = pending.subarray(index + nextDelimiter.length);
            await finishStream(stream);
            stream = null;
            state = 'afterBoundary';
            continue;
          }
          const safeLength = Math.max(0, pending.length - (nextDelimiter.length - 1));
          if (safeLength) {
            await writeChunk(stream, pending.subarray(0, safeLength));
            size += safeLength;
            pending = pending.subarray(safeLength);
          }
          break;
        }
        if (state === 'field') {
          const index = pending.indexOf(nextDelimiter);
          if (index !== -1) {
            const value = pending.toString('utf8', 0, index);
            if (value.length > MULTIPART_FIELD_LIMIT) throw new UploadError(400, 'Upload field is too large.');
            if (fieldName) fields[fieldName] = value;
            pending = pending.subarray(index + nextDelimiter.length);
            state = 'afterBoundary';
            continue;
          }
          if (pending.length > MULTIPART_FIELD_LIMIT) throw new UploadError(400, 'Upload field is too large.');
          break;
        }
      }
    }
    if (aborted) throw new UploadError(400, 'Upload was cancelled.');
    if (!done || !file || !tempPath) throw new UploadError(400, 'No artwork file was received.');
    if (stream) { await finishStream(stream); stream = null; }
    if (streamError) throw streamError;

    const handle = await fsp.open(tempPath, 'r');
    let head;
    try {
      head = Buffer.alloc(16);
      const result = await handle.read(head, 0, 16, 0);
      head = head.subarray(0, result.bytesRead);
    } finally {
      await handle.close();
    }
    if (!matchesImageSignature(head, file.mime)) {
      throw new UploadError(400, 'File content does not match the declared image format.');
    }
    if (!size) throw new UploadError(400, 'Artwork file is empty.');

    const base = path.basename(file.filename, path.extname(file.filename));
    let stored = '';
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const candidate = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}-${slug(base, 'artwork')}${file.ext}`;
      if (!fs.existsSync(path.join(UPLOAD_DIR, candidate))) { stored = candidate; break; }
    }
    if (!stored) throw new UploadError(500, 'Could not reserve a unique file name. Please try again.');
    await fsp.rename(tempPath, path.join(UPLOAD_DIR, stored));
    tempPath = '';
    return { img: `assets/uploads/${stored}`, file: file.filename, bytes: size };
  } finally {
    req.off('aborted', onAbort);
    if (stream && !stream.destroyed) stream.destroy();
    if (tempPath) await fsp.unlink(tempPath).catch(() => {});
  }
}

function readReferences() {
  try {
    const data = JSON.parse(fs.readFileSync(REFS_META_FILE, 'utf8'));
    return Array.isArray(data.items) ? data : { items: [] };
  } catch (_) {
    return { items: [] };
  }
}
function writeReferences(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const payload = { items: Array.isArray(data.items) ? data.items : [] };
  fs.writeFileSync(REFS_META_FILE, JSON.stringify(payload, null, 2), 'utf8');
  return payload;
}
function saveReferenceFile(buffer, originalName, mime) {
  const ext = extForMime(mime) || path.extname(safeFilename(originalName)).toLowerCase() || '.bin';
  const id = crypto.randomBytes(16).toString('hex');
  const stored = `${Date.now()}-${id}${ext}`;
  fs.mkdirSync(REFS_DIR, { recursive: true });
  fs.writeFileSync(path.join(REFS_DIR, stored), buffer, { mode: 0o600 });
  return { id, stored, ext, mime };
}
function refFilePath(meta) {
  const name = path.basename(String(meta && meta.stored || ''));
  if (!name) return '';
  const abs = path.resolve(REFS_DIR, name);
  const root = path.resolve(REFS_DIR);
  if (!abs.startsWith(root + path.sep)) return '';
  return abs;
}

function serveStatic(res, pathname) {
  let relative = pathname;
  // Reject traversal (including encoded slashes, already decoded here).
  if (relative.includes('\\') || relative.includes('\0') || relative.split('/').includes('..')) {
    return json(res, 404, { error: 'Not found.' });
  }
  if (relative === '/') relative = '/index.html';
  if (relative === '/dist' || relative === '/dist/') relative = '/dist/index.html';
  if (!PUBLIC_FILES.has(relative) && !relative.startsWith('/assets/') && !relative.startsWith('/dist/')) {
    return json(res, 404, { error: 'Not found.' });
  }
  // Uploaded artwork may live on a configured persistent volume.
  let absolute;
  if (relative.startsWith('/assets/uploads/')) {
    const rest = relative.slice('/assets/uploads/'.length);
    absolute = path.resolve(UPLOAD_DIR, rest);
    if (!absolute.startsWith(path.resolve(UPLOAD_DIR) + path.sep) && absolute !== path.resolve(UPLOAD_DIR)) {
      return json(res, 403, { error: 'Forbidden.' });
    }
  } else {
    absolute = path.resolve(ROOT, `.${relative}`);
    if (!absolute.startsWith(ROOT + path.sep)) return json(res, 403, { error: 'Forbidden.' });
  }
  fs.stat(absolute, (error, stat) => {
    if (error || !stat.isFile()) return json(res, 404, { error: 'Not found.' });
    const ext = path.extname(absolute).toLowerCase();
    res.writeHead(200, {
      'Content-Type': CONTENT_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' || ext === '.js' || ext === '.css' ? 'no-store' : 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': relative.startsWith('/admin') ? 'DENY' : 'SAMEORIGIN'
    });
    fs.createReadStream(absolute).pipe(res);
  });
}

async function handleLogin(req, res) {
  const ip = clientIP(req);
  if (loginBlocked(ip)) return json(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
  const admin = readAdmin();
  if (!admin || !admin.hash) {
    return json(res, 503, { error: 'No administrator is configured yet. Run: node setup-admin.js' });
  }
  if (!isSameOrigin(req)) return json(res, 403, { error: 'Invalid request origin.' });
  let body;
  try {
    body = JSON.parse(await readBody(req, 4096));
  } catch (_) {
    return json(res, 400, { error: 'Invalid login request.' });
  }
  const email = safeText(body.email, 160).toLowerCase();
  const password = String(body.password || '');
  const validEmail = email === String(admin.email || '').toLowerCase();
  const validPassword = verifyPassword(password, admin.hash);
  if (!validEmail || !validPassword) {
    recordLoginFailure(ip);
    return json(res, 401, { error: 'Incorrect email or password.' });
  }
  loginAttempts.delete(ip);
  const id = crypto.randomBytes(18).toString('base64url');
  const expires = Date.now() + SESSION_MS;
  setSessionCookie(res, signSession(id, expires), req);
  return json(res, 200, { authenticated: true, email: admin.email, expires });
}

function parseDataUrlImage(data) {
  const match = /^data:(image\/(png|jpeg|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/.exec(String(data || ''));
  if (!match) return null;
  const mime = match[1];
  const buffer = Buffer.from(match[3], 'base64');
  return { mime, buffer };
}

async function handleUpload(req, res) {
  if (!isSameOrigin(req)) return json(res, 403, { error: 'Invalid request origin.' });
  try {
    return json(res, 200, await receiveArtwork(req));
  } catch (error) {
    console.error('[twisted-visage] artwork upload failed:', error);
    const storageFull = error.code === 'ENOSPC' || error.code === 'EDQUOT';
    const status = error.status || (storageFull ? 507 : 500);
    const message = error.publicMessage
      || (storageFull ? 'Storage is full or unavailable. The artwork was not saved.' : 'Upload failed. Please try again.');
    if (!res.headersSent) return json(res, status, { error: message });
    return res.end();
  }
}

async function handleReferenceSubmit(req, res) {
  // Public endpoint for commission reference uploads. No admin session required.
  // Origin is not enforced for public form posts (same-site form), but payload is strictly validated.
  let body;
  try {
    const maxTotal = (Math.ceil(MAX_REFERENCE_UPLOAD_BYTES * 1.4) * MAX_REFERENCE_FILES) + (2 * 1024 * 1024);
    body = JSON.parse(await readBody(req, maxTotal));
  } catch (error) {
    return json(res, error.status || 400, { error: 'Invalid reference submission.' });
  }
  const name = safeText(body.name, 120);
  const email = safeEmail(body.email);
  const world = safeText(body.world, 40).toLowerCase() === 'lilith' ? 'lilith' : 'lixue';
  const service = safeText(body.service, 160);
  const brief = safeText(body.brief, 4000);
  const files = Array.isArray(body.files) ? body.files : [];
  if (!name || !email || !service || !brief) return json(res, 400, { error: 'Name, a valid email, service, and brief are required.' });
  if (files.length > MAX_REFERENCE_FILES) return json(res, 400, { error: `You can upload up to ${MAX_REFERENCE_FILES} reference images at once.` });

  const saved = [];
  for (const item of files) {
    const parsed = parseDataUrlImage(item && item.data);
    const originalName = safeFilename(item && item.name || 'reference');
    const note = safeText(item && item.note, 500);
    if (!parsed) {
      // cleanup saved files on validation failure
      saved.forEach(f => { try { fs.unlinkSync(refFilePath(f)); } catch (_) {} });
      return json(res, 400, { error: `Unsupported file type: ${originalName}. Allowed: PNG, JPG/JPEG, WebP, GIF.` });
    }
    if (!parsed.buffer.length || parsed.buffer.length > MAX_REFERENCE_UPLOAD_BYTES) {
      saved.forEach(f => { try { fs.unlinkSync(refFilePath(f)); } catch (_) {} });
      return json(res, 413, { error: `"${originalName}" is too large. Max ${Math.floor(MAX_REFERENCE_UPLOAD_BYTES / (1024 * 1024))} MB per image.` });
    }
    const stored = saveReferenceFile(parsed.buffer, originalName, parsed.mime);
    saved.push({
      id: stored.id,
      stored: stored.stored,
      originalName,
      mime: parsed.mime,
      size: parsed.buffer.length,
      note
    });
  }

  const record = {
    id: crypto.randomBytes(10).toString('hex'),
    createdAt: new Date().toISOString(),
    name,
    email,
    world,
    service,
    brief,
    files: saved
  };
  const store = readReferences();
  store.items.unshift(record);
  store.items = store.items.slice(0, 500);
  writeReferences(store);

  return json(res, 200, {
    ok: true,
    referenceId: record.id,
    count: saved.length,
    message: 'Reference submission received.'
  });
}

async function handleAdminReferences(req, res) {
  if (req.method === 'GET') {
    const store = readReferences();
    const items = store.items.map(item => ({
      ...item,
      files: (item.files || []).map(f => ({
        id: f.id,
        originalName: f.originalName,
        mime: f.mime,
        size: f.size,
        note: f.note || '',
        url: `/api/admin/references/file/${encodeURIComponent(item.id)}/${encodeURIComponent(f.id)}`
      }))
    }));
    return json(res, 200, { items });
  }
  if (req.method !== 'DELETE') return json(res, 405, { error: 'Method not allowed.' });
  if (!isSameOrigin(req)) return json(res, 403, { error: 'Invalid request origin.' });
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const parts = decodeURIComponent(url.pathname).split('/').filter(Boolean);
  // /api/admin/references/:submissionId or /api/admin/references/:submissionId/:fileId
  const submissionId = parts[3] || '';
  const fileId = parts[4] || '';
  const store = readReferences();
  const idx = store.items.findIndex(item => item.id === submissionId);
  if (idx === -1) return json(res, 404, { error: 'Reference submission not found.' });
  const item = store.items[idx];
  if (fileId) {
    const file = (item.files || []).find(f => f.id === fileId);
    if (!file) return json(res, 404, { error: 'Reference file not found.' });
    const abs = refFilePath(file);
    if (abs) { try { fs.unlinkSync(abs); } catch (_) {} }
    item.files = (item.files || []).filter(f => f.id !== fileId);
    if (item.files.length === 0) store.items.splice(idx, 1);
  } else {
    (item.files || []).forEach(f => { const abs = refFilePath(f); if (abs) { try { fs.unlinkSync(abs); } catch (_) {} } });
    store.items.splice(idx, 1);
  }
  writeReferences(store);
  return json(res, 200, { ok: true });
}

async function handleAdminReferenceFile(req, res) {
  // /api/admin/references/file/:submissionId/:fileId
  const parts = decodeURIComponent(new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname).split('/').filter(Boolean);
  const submissionId = parts[4] || '';
  const fileId = parts[5] || '';
  const store = readReferences();
  const item = store.items.find(i => i.id === submissionId);
  const file = item && (item.files || []).find(f => f.id === fileId);
  if (!file) return json(res, 404, { error: 'Not found.' });
  const abs = refFilePath(file);
  if (!abs) return json(res, 404, { error: 'Not found.' });
  fs.stat(abs, (error, stat) => {
    if (error || !stat.isFile()) return json(res, 404, { error: 'Not found.' });
    const ext = path.extname(abs).toLowerCase();
    res.writeHead(200, {
      'Content-Type': mimeForExt(ext) || file.mime || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-store',
      'Content-Disposition': `inline; filename="${safeFilename(file.originalName || ('reference' + ext)).replace(/"/g, '')}"`,
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(abs).pipe(res);
  });
}

async function handleAdminContent(req, res) {
  if (req.method === 'GET') return json(res, 200, { content: readContent() });
  if (req.method !== 'PUT') return json(res, 405, { error: 'Method not allowed.' });
  if (!isSameOrigin(req)) return json(res, 403, { error: 'Invalid request origin.' });
  let body;
  try {
    body = JSON.parse(await readBodyToFile(req));
  } catch (error) {
    const storageFull = error.code === 'ENOSPC' || error.code === 'EDQUOT';
    const message = storageFull ? 'Storage is full or unavailable. Changes were not saved.' : 'Invalid content payload.';
    return json(res, error.status || (storageFull ? 507 : 400), { error: message });
  }
  const content = writeContent(body && body.content ? body.content : body);
  return json(res, 200, { ok: true, content });
}

async function handlePasswordChange(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });
  if (!isSameOrigin(req)) return json(res, 403, { error: 'Invalid request origin.' });
  let body;
  try {
    body = JSON.parse(await readBody(req, 4096));
  } catch (_) {
    return json(res, 400, { error: 'Invalid request.' });
  }
  const admin = readAdmin();
  if (!admin || !verifyPassword(String(body.currentPassword || ''), admin.hash)) {
    return json(res, 401, { error: 'Current password is incorrect.' });
  }
  const next = String(body.newPassword || '');
  if (next.length < 8) return json(res, 400, { error: 'Use at least 8 characters.' });
  admin.hash = hashPassword(next);
  admin.updatedAt = new Date().toISOString();
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(admin, null, 2), { mode: 0o600 });
  return json(res, 200, { ok: true });
}

const server = http.createServer(async (req, res) => {
  try {
    const parsed = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(parsed.pathname);
    const method = req.method || 'GET';
    const session = sessionFromRequest(req);
    const admin = readAdmin();

    if (pathname === '/api/session' && method === 'GET') {
      return json(res, 200, {
        authenticated: Boolean(session && admin),
        email: session && admin ? admin.email : '',
        adminConfigured: Boolean(admin)
      });
    }

    if (pathname === '/api/login' && method === 'POST') return handleLogin(req, res);
    if (pathname === '/api/logout' && method === 'POST') {
      if (session && session.id) revoked.add(session.id);
      clearSessionCookie(res, req);
      return json(res, 200, { ok: true });
    }

    if (pathname === '/api/content' && method === 'GET') {
      return json(res, 200, { content: readContent() });
    }

    // Public: client reference image submission for commission requests.
    if (pathname === '/api/references' && method === 'POST') {
      return handleReferenceSubmit(req, res);
    }

    if (pathname.startsWith('/api/admin/')) {
      if (!session || !admin) return json(res, 401, { error: 'Authentication required.' });
      if (pathname === '/api/admin/content' && (method === 'GET' || method === 'PUT')) {
        return handleAdminContent(req, res);
      }
      if (pathname === '/api/admin/upload' && method === 'POST') return handleUpload(req, res);
      if (pathname === '/api/admin/password' && method === 'POST') return handlePasswordChange(req, res);
      if (pathname === '/api/admin/references' && (method === 'GET' || method === 'DELETE')) return handleAdminReferences(req, res);
      if (pathname.startsWith('/api/admin/references/') && method === 'DELETE') return handleAdminReferences(req, res);
      if (pathname.startsWith('/api/admin/references/file/') && method === 'GET') return handleAdminReferenceFile(req, res);
      return json(res, 404, { error: 'Not found.' });
    }

    if (pathname === '/admin/login') return serveStatic(res, '/admin.html');

    if (pathname === '/admin' || pathname === '/admin.html') {
      if (!session || !admin) return redirect(res, '/admin/login');
      return serveStatic(res, '/admin.html');
    }

    return serveStatic(res, pathname);
  } catch (error) {
    console.error('[twisted-visage]', error);
    if (!res.headersSent) return json(res, error.status || 500, { error: 'Server error.' });
    res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Twisted Visage running at http://${HOST}:${PORT}/`);
  console.log(`Admin: http://${HOST}:${PORT}/admin/login`);
  console.log(`Client reference image limit: ${Math.floor(MAX_REFERENCE_UPLOAD_BYTES / (1024 * 1024))} MB (${PERSISTENT_NOTE})`);
  console.log('Portfolio artwork uploads: no application size or count limit.');
  if (!readAdmin()) console.log('Administrator not configured. Run: node setup-admin.js');
});
