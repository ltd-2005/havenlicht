// Photo cache for hosts that cannot set cache headers (GitHub Pages sends max-age=600 for everything).
// Photos are served from this cache at once and refreshed in the background once a copy is a day old.
// It never touches HTML, JS or CSS, so a deploy shows immediately. If a photo is replaced under the same
// name, raise the number in CACHE so every visitor drops the old copies.
const CACHE = 'havenlicht-photos-v1', DAY = 864e5;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('havenlicht-photos-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range')) return;
  if (!/\/img\/[^?]*\.(avif|webp|jpg|png)$/.test(url.pathname)) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req, { ignoreVary: true });
    const refresh = () => fetch(req).then((res) => { if (res.ok && res.status === 200) cache.put(req, res.clone()); return res; });
    if (!hit) return refresh();
    if (!(Date.now() - Date.parse(hit.headers.get('date') || '') < DAY)) e.waitUntil(refresh().catch(() => {}));
    return hit;
  }));
});
