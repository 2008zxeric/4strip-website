#!/usr/bin/env node
/* ============================================================
 * 四季游官网内容后台 · admin.4strip.com
 * 零依赖 Node（>=18），单文件服务：
 *   node server.js passwd   # 交互设置管理员口令（只存 scrypt 哈希）
 *   node server.js init     # 从 content.js 生成 data/content.json
 *   node server.js          # 启动（默认 127.0.0.1:8787）
 * 环境变量：PORT / HOST / SITE_DIR（静态站 public 目录）/ PREVIEW_URL
 * 说明：本文件不包含任何口令或密钥；首次启动自动生成 data/secret。
 * ============================================================ */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');

const ROOT = __dirname;
const DATA = path.join(ROOT, 'data');
const BACKUPS = path.join(DATA, 'backups');
const SITE_DIR = process.env.SITE_DIR || path.resolve(ROOT, '..', 'site', 'public');
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const PREVIEW_URL = process.env.PREVIEW_URL || 'http://127.0.0.1:8123/';
const AUTH_FILE = path.join(DATA, 'auth.json');
const SECRET_FILE = path.join(DATA, 'secret');
const CONTENT_FILE = path.join(DATA, 'content.json');
const BACKUP_KEEP = 60;
const COOKIE = 's4adm';
const MAX_BODY = 30 * 1024 * 1024;

fs.mkdirSync(BACKUPS, { recursive: true });

/* ---------- 工具 ---------- */
const json = (res, code, obj, extra = {}) => {
  const body = JSON.stringify(obj);
  res.writeHead(code, Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  }, extra));
  res.end(body);
};
const readBody = (req) => new Promise((resolve, reject) => {
  let size = 0; const chunks = [];
  req.on('data', c => {
    size += c.length;
    if (size > MAX_BODY) { reject(new Error('too_large')); req.destroy(); return; }
    chunks.push(c);
  });
  req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  req.on('error', reject);
});
const getSecret = () => {
  if (!fs.existsSync(SECRET_FILE)) {
    fs.writeFileSync(SECRET_FILE, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
  }
  return fs.readFileSync(SECRET_FILE, 'utf8').trim();
};
const sign = (payload) => crypto.createHmac('sha256', getSecret()).update(payload).digest('base64url');
const makeCookie = () => {
  const payload = Buffer.from(JSON.stringify({ u: 'admin', exp: Date.now() + 12 * 3600 * 1000 })).toString('base64url');
  return `${COOKIE}=${payload}.${sign(payload)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200` + (process.env.COOKIE_SECURE ? '; Secure' : '');
};
const parseCookies = (req) => Object.fromEntries((req.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(p => p.length === 2));
const isAuthed = (req) => {
  const c = parseCookies(req)[COOKIE];
  if (!c) return false;
  const [payload, sig] = c.split('.');
  if (!payload || !sig) return false;
  const want = sign(payload);
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Date.now() < exp;
  } catch (_) { return false; }
};

/* ---------- 口令 ---------- */
const hashPass = (pw, salt) => crypto.scryptSync(String(pw), salt, 64).toString('hex');
const verifyPass = (pw) => {
  if (!fs.existsSync(AUTH_FILE)) return false;
  const { salt, hash } = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'));
  const got = hashPass(pw, salt);
  return got.length === hash.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(hash));
};

/* ---------- 内容 ---------- */
function contentFromJs() {
  const js = fs.readFileSync(path.join(SITE_DIR, 'content.js'), 'utf8');
  const sb = { window: {} };
  vm.runInNewContext(js, sb, { timeout: 2000 });
  if (!sb.window.SITE_CONTENT) throw new Error('content.js 里没有 window.SITE_CONTENT');
  return sb.window.SITE_CONTENT;
}
function loadContent() {
  if (fs.existsSync(CONTENT_FILE)) return JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'));
  const c = contentFromJs();
  fs.writeFileSync(CONTENT_FILE, JSON.stringify(c, null, 2));
  return c;
}
function writeJsonAtomic(file, obj) {
  const tmp = file + '.tmp-' + Date.now();
  fs.writeFileSync(tmp, typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}
function backup(tag) {
  const name = `content-${new Date().toISOString().replace(/[:.]/g, '-')}-${tag}.json`;
  fs.writeFileSync(path.join(BACKUPS, name), fs.readFileSync(CONTENT_FILE));
  const files = fs.readdirSync(BACKUPS).filter(f => f.endsWith('.json')).sort();
  while (files.length > BACKUP_KEEP) fs.unlinkSync(path.join(BACKUPS, files.shift()));
  return name;
}
function audit(line) {
  fs.appendFileSync(path.join(DATA, 'audit.log'), `${new Date().toISOString()} ${line}\n`);
}
function saveContent(obj) {
  backup('auto');
  writeJsonAtomic(CONTENT_FILE, obj);
  // 发布到静态站：前台 app.js 启动时 fetch('content.json') 覆盖内置 content.js
  writeJsonAtomic(path.join(SITE_DIR, 'content.json'), obj);
  audit(`save keys=${Object.keys(obj).length} bytes=${JSON.stringify(obj).length}`);
}

/* ---------- 微信小程序公开入口（URL Link + 小程序码） ----------
 * 凭证只从服务器读取（不要写入仓库）：
 *   data/wx.json  {"appId":"wx...","appSecret":"..."}  或  {"apps":{"wx...":"secret"}}
 *   或环境变量 WX_APPID / WX_APPSECRET
 * URL Link 每次点击实时生成（微信规则：单链接仅限 1 个用户、最长 30 天），所以不落库。
 * ---------- */
const WX_FILE = path.join(DATA, 'wx.json');
const WX_CACHE = path.join(DATA, 'wx-cache');
const WX_TOKENS = new Map();
const WX_RATE = new Map();

function wxSecrets() {
  const out = {};
  if (process.env.WX_APPID && process.env.WX_APPSECRET) out[process.env.WX_APPID] = process.env.WX_APPSECRET;
  try {
    const j = JSON.parse(fs.readFileSync(WX_FILE, 'utf8'));
    if (j && j.apps) Object.assign(out, j.apps);
    if (j && j.appId && j.appSecret) out[j.appId] = j.appSecret;
  } catch (_) {}
  return out;
}
function wxCors(req, res) {
  const o = req.headers.origin || '';
  if (/^(https:\/\/(new|admin|www)\.4strip\.com|http:\/\/(127\.0\.0\.1|localhost)(:\d+)?)$/.test(o)) {
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '600');
  }
}
function wxRateOk(ip, kind, max) {
  const k = ip + '|' + kind, now = Date.now(), win = 10 * 60 * 1000;
  const arr = (WX_RATE.get(k) || []).filter(t => now - t < win);
  if (arr.length >= max) { WX_RATE.set(k, arr); return false; }
  arr.push(now); WX_RATE.set(k, arr); return true;
}
function wxProduct(brandId, idx) {
  const pick = (cc) => {
    const b = cc && (cc.business || []).find(x => x.id === brandId);
    const t = b && (b.products || [])[Number(idx)];
    return b && t ? { b, t } : null;
  };
  let r = null;
  try { r = pick(loadContent()); } catch (_) {}
  if (!r) { try { r = pick(contentFromJs()); } catch (_) {} }
  if (!r) return null;
  const appId = (r.b.weapp && r.b.weapp.appId) || '';
  const weappPath = String(r.t.weappPath || '').trim();
  if (!appId || !weappPath || /REPLACE_WITH/i.test(weappPath)) return null;
  const clean = weappPath.replace(/^\/+/, '');
  if (!/^pages\/[A-Za-z0-9_\-\/]+/.test(clean)) return null;
  const parts = clean.split('?');
  return { appId, page: '/' + parts[0], query: parts.slice(1).join('?') };
}
async function wxGetToken(appId) {
  const secret = wxSecrets()[appId];
  if (!secret) throw new Error('wx_not_configured');
  const c = WX_TOKENS.get(appId);
  if (c && c.exp > Date.now() + 5 * 60000) return c.token;
  const r = await fetch('https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=' + encodeURIComponent(appId) + '&secret=' + encodeURIComponent(secret), { signal: AbortSignal.timeout(15000) });
  const j = await r.json();
  if (!j.access_token) throw new Error('wx_token_' + (j.errcode || 'fail') + (j.errmsg ? ':' + j.errmsg : ''));
  WX_TOKENS.set(appId, { token: j.access_token, exp: Date.now() + (j.expires_in || 7200) * 1000 });
  return j.access_token;
}
async function wxUrlLink(appId, page, query) {
  const token = await wxGetToken(appId);
  const body = { path: page, query: query || '', is_expire: true, expire_type: 0, expire_time: Math.floor(Date.now() / 1000) + 29 * 86400, env_version: 'release' };
  const r = await fetch('https://api.weixin.qq.com/wxa/generate_urllink?access_token=' + encodeURIComponent(token), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  const j = await r.json();
  if (!j.url_link) throw new Error('wx_urllink_' + (j.errcode || 'fail') + (j.errmsg ? ':' + j.errmsg : ''));
  return j.url_link;
}
async function wxQr(appId, page, query) {
  const token = await wxGetToken(appId);
  const full = page + (query ? '?' + query : '');
  const key = crypto.createHash('sha1').update(appId + '|' + full).digest('hex').slice(0, 16);
  fs.mkdirSync(WX_CACHE, { recursive: true });
  const file = path.join(WX_CACHE, 'qr-' + key + '.png');
  if (fs.existsSync(file)) return fs.readFileSync(file);
  const r = await fetch('https://api.weixin.qq.com/wxa/getwxacode?access_token=' + encodeURIComponent(token), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: full, width: 430, check_path: true, env_version: 'release' }), signal: AbortSignal.timeout(15000) });
  const ct = r.headers.get('content-type') || '';
  const buf = Buffer.from(await r.arrayBuffer());
  if (!ct.includes('image') || !buf.length) {
    let msg = 'wx_qr_fail';
    try { const j = JSON.parse(buf.toString('utf8')); msg = 'wx_qr_' + j.errcode + ':' + j.errmsg; } catch (_) {}
    throw new Error(msg);
  }
  const tmp = file + '.tmp-' + Date.now();
  fs.writeFileSync(tmp, buf); fs.renameSync(tmp, file);
  return buf;
}

/* ---------- 登录限流 ---------- */
const fails = new Map();
const LOCK_MS = 15 * 60 * 1000, MAX_FAIL = 5;

/* ---------- 静态文件 ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.ico': 'image/x-icon' };
function serveFile(res, file, cache = 'no-store') {
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' });
    res.end(buf);
  });
}
const safeJoin = (base, rel) => {
  const p = path.resolve(base, '.' + path.sep + String(rel).replace(/^\/+/, ''));
  return p.startsWith(path.resolve(base) + path.sep) ? p : null;
};

/* ---------- 路由 ---------- */
const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  const p = u.pathname;
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

  try {
    /* --- 微信小程序公开入口（无需登录，限流 + 仅允许已发布产品） --- */
    if (p.startsWith('/api/wx/')) wxCors(req, res);
    if (req.method === 'OPTIONS' && p.startsWith('/api/wx/')) { res.writeHead(204); return res.end(); }
    if (p === '/api/wx/urllink' && req.method === 'POST') {
      if (!wxRateOk(ip, 'link', 40)) return json(res, 429, { ok: false, error: 'too_many' });
      let body = {};
      try { body = JSON.parse(await readBody(req)); } catch (_) { return json(res, 400, { ok: false, error: 'bad_json' }); }
      const it = wxProduct(String(body.brand || ''), body.idx);
      if (!it) return json(res, 404, { ok: false, error: 'product_not_ready' });
      try {
        const url = await wxUrlLink(it.appId, it.page, it.query);
        audit(`wx urllink ${it.appId} ${it.page} ${ip}`);
        return json(res, 200, { ok: true, url });
      } catch (e) {
        console.error('[wx urllink]', e && e.message);
        return json(res, 502, { ok: false, error: String((e && e.message) || 'wx_fail').slice(0, 160) });
      }
    }
    if (p === '/api/wx/qrcode' && req.method === 'GET') {
      if (!wxRateOk(ip, 'qr', 80)) { res.writeHead(429, { 'Content-Type': 'text/plain' }); return res.end('too many'); }
      const it = wxProduct(u.searchParams.get('brand') || '', u.searchParams.get('idx'));
      if (!it) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not ready'); }
      try {
        const buf = await wxQr(it.appId, it.page, it.query);
        res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' });
        return res.end(buf);
      } catch (e) {
        console.error('[wx qr]', e && e.message);
        res.writeHead(502, { 'Content-Type': 'text/plain' }); return res.end(String((e && e.message) || 'wx_fail').slice(0, 160));
      }
    }
    /* --- API --- */
    if (p === '/api/health') return json(res, 200, { ok: true, siteDir: SITE_DIR, hasPass: fs.existsSync(AUTH_FILE), preview: PREVIEW_URL });

    if (p === '/api/login' && req.method === 'POST') {
      const f = fails.get(ip);
      if (f && f.until && Date.now() < f.until) return json(res, 429, { error: 'locked', retryIn: Math.ceil((f.until - Date.now()) / 1000) });
      if (!fs.existsSync(AUTH_FILE)) return json(res, 503, { error: 'no_password' });
      let body = {};
      try { body = JSON.parse(await readBody(req)); } catch (_) { return json(res, 400, { error: 'bad_json' }); }
      if (verifyPass(body.password || '')) {
        fails.delete(ip); audit(`login ok ${ip}`);
        return json(res, 200, { ok: true }, { 'Set-Cookie': makeCookie() });
      }
      const n = ((f && f.n) || 0) + 1;
      fails.set(ip, { n, until: n >= MAX_FAIL ? Date.now() + LOCK_MS : 0 });
      audit(`login fail ${ip} n=${n}`);
      return json(res, 401, { error: 'bad_password', left: Math.max(0, MAX_FAIL - n) });
    }
    if (p === '/api/logout' && req.method === 'POST') {
      return json(res, 200, { ok: true }, { 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax` });
    }

    if (p.startsWith('/api/')) {
      if (!isAuthed(req)) return json(res, 401, { error: 'unauthorized' });

      if (p === '/api/state') {
        return json(res, 200, {
          content: loadContent(),
          backups: fs.readdirSync(BACKUPS).filter(f => f.endsWith('.json')).sort().reverse().slice(0, 20),
          preview: PREVIEW_URL, siteDir: SITE_DIR
        });
      }
      if (p === '/api/save' && req.method === 'POST') {
        let body;
        try { body = JSON.parse(await readBody(req)); } catch (_) { return json(res, 400, { error: 'bad_json' }); }
        const c = body && body.content;
        if (!c || typeof c !== 'object' || !c.brand || !Array.isArray(c.news)) return json(res, 400, { error: 'invalid_content' });
        saveContent(c);
        return json(res, 200, { ok: true, savedAt: new Date().toISOString() });
      }
      if (p === '/api/upload' && req.method === 'POST') {
        let body;
        try { body = JSON.parse(await readBody(req)); } catch (_) { return json(res, 400, { error: 'bad_json' }); }
        const m = /^data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(body.data || '');
        if (!m) return json(res, 400, { error: 'bad_image' });
        const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
        const buf = Buffer.from(m[2], 'base64');
        if (buf.length > 12 * 1024 * 1024) return json(res, 413, { error: 'too_big' });
        const dir = path.join(SITE_DIR, 'img', 'uploads');
        fs.mkdirSync(dir, { recursive: true });
        const name = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10) + '.' + ext;
        fs.writeFileSync(path.join(dir, name), buf);
        audit(`upload ${name} ${buf.length}B`);
        return json(res, 200, { ok: true, url: 'img/uploads/' + name });
      }
      if (p === '/api/restore' && req.method === 'POST') {
        let body = {};
        try { body = JSON.parse(await readBody(req)); } catch (_) {}
        if (!/^content-[\w.:-]+\.json$/.test(body.file || '')) return json(res, 400, { error: 'bad_name' });
        const src = path.join(BACKUPS, body.file);
        if (!fs.existsSync(src)) return json(res, 404, { error: 'not_found' });
        const c = JSON.parse(fs.readFileSync(src, 'utf8'));
        backup('pre-restore');
        writeJsonAtomic(CONTENT_FILE, c);
        writeJsonAtomic(path.join(SITE_DIR, 'content.json'), c);
        audit(`restore ${body.file}`);
        return json(res, 200, { ok: true, content: c });
      }
      return json(res, 404, { error: 'no_route' });
    }

    /* --- 静态 --- */
    if (p === '/' || p === '/index.html') return serveFile(res, path.join(ROOT, 'public', 'index.html'));
    if (p.startsWith('/site/')) {
      const f = safeJoin(SITE_DIR, decodeURIComponent(p.slice(6)));
      if (!f) { res.writeHead(400); return res.end('bad path'); }
      return serveFile(res, f, p.includes('/uploads/') ? 'public, max-age=86400' : 'no-store');
    }
    const f2 = safeJoin(path.join(ROOT, 'public'), decodeURIComponent(p));
    if (f2 && fs.existsSync(f2) && fs.statSync(f2).isFile()) return serveFile(res, f2);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('not found');
  } catch (e) {
    console.error('[err]', e && e.message);
    if (!res.headersSent) json(res, 500, { error: 'server_error' });
  }
});

/* ---------- CLI ---------- */
function askHidden(q) {
  return new Promise((resolve) => {
    process.stdout.write(q);
    const stdin = process.stdin;
    const wasRaw = stdin.isRaw;
    stdin.setRawMode && stdin.setRawMode(true); stdin.resume(); stdin.setEncoding('utf8');
    let buf = '';
    const onData = (ch) => {
      if (ch === '\n' || ch === '\r') { stdin.setRawMode && stdin.setRawMode(wasRaw || false); stdin.pause(); stdin.removeListener('data', onData); process.stdout.write('\n'); resolve(buf); }
      else if (ch === '\u0003') { process.exit(1); }
      else if (ch === '\u007f') { if (buf) { buf = buf.slice(0, -1); } }
      else buf += ch;
    };
    stdin.on('data', onData);
  });
}
(async () => {
  const cmd = process.argv[2];
  if (cmd === 'passwd') {
    const a = await askHidden('新管理员口令（≥10 位）: ');
    if (String(a).length < 10) { console.log('太短，至少 10 位。'); process.exit(1); }
    const b = await askHidden('再输一次: ');
    if (a !== b) { console.log('两次不一致。'); process.exit(1); }
    const salt = crypto.randomBytes(16).toString('hex');
    fs.writeFileSync(AUTH_FILE, JSON.stringify({ salt, hash: hashPass(a, salt) }, null, 2), { mode: 0o600 });
    console.log('已写入 data/auth.json（只存哈希）。');
    process.exit(0);
  }
  if (cmd === 'init') {
    const c = contentFromJs();
    writeJsonAtomic(CONTENT_FILE, c);
    console.log('已从 content.js 生成 data/content.json，字段：', Object.keys(c).join(', '));
    process.exit(0);
  }
  server.listen(PORT, HOST, () => {
    console.log(`admin server on http://${HOST}:${PORT}  SITE_DIR=${SITE_DIR}`);
    console.log(`hasPass=${fs.existsSync(AUTH_FILE)}  首次使用：node server.js passwd`);
  });
})();
