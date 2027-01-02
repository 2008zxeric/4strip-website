/* 四季游官网 Service Worker — 重复访问秒开
 * 策略：
 *  - HTML / content.json：network-first（永远先拿新版，离线才用缓存）
 *  - JS/CSS/图片：stale-while-revalidate（先用缓存秒开，后台更新，下次即新版）
 * 更新：每次发布递增 VERSION，新 SW 安装后 skipWaiting+清旧缓存，
 *       不会被旧版本卡住（最迟下一次访问即新版）。
 * 注意：境内 autosync 需把 sw.js 纳入同步清单，SW 才会上线（注册失败静默降级）。
 */
const VERSION = 'v9.16-20261226c';
const CACHE = '4strip-' + VERSION;
const CORE = ['./', 'index.html', 'style.css', 'content.js', 'app.js', 'img/logo-white.webp'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isDoc = req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('content.json');
  if (isDoc) {
    e.respondWith(
      fetch(req)
        .then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return r; })
        .catch(() => caches.match(req).then((m) => m || caches.match('index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return r; })
        .catch(() => cached);
      return cached || network;
    })
  );
});

/* autosync probe 2027-01-02 14:33 */
