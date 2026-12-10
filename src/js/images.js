// Photos arrive before the scroll does.
// 1. Every photo fades in over its tiny blurred preview once it has loaded and decoded, so nothing pops in.
// 2. Before a lazy photo starts, its sizes attribute is set to the frame's real width, so a small frame never fetches a big file.
// 3. Anything within about two and a half screens (in every direction, for the sideways film strip) loads at once and
//    keeps doing so while the page scrolls. After the page has loaded, every other photo on the page follows, nearest first,
//    four at a time, while the visitor is still reading the top. Save-Data and 2G only get the near-screen part.
import { $$ } from './env.js';

const slowNet = (() => { const c = navigator.connection || {}; return !!c.saveData || /2g/.test(c.effectiveType || ''); })();

const settle = (img) => new Promise((res) => {
  const done = () => { img.classList.add('ok'); (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(res); };
  if (img.complete && img.naturalWidth) done();
  else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', () => { img.classList.add('ok'); res(); }, { once: true }); }
});

function fitSizes(img) {
  const frame = img.closest('.ph') || img.parentElement;
  const w = Math.ceil(frame.getBoundingClientRect().width || frame.offsetWidth || 0);
  if (w < 8) return;
  const s = `${w}px`;
  img.sizes = s;
  img.parentElement.querySelectorAll('source').forEach((x) => { x.sizes = s; });
}

function fetchNow(img) {
  if (img._ahead) return img._ahead;
  fitSizes(img);
  img.loading = 'eager';
  img._ahead = settle(img);
  return img._ahead;
}

export function initPhotos() {
  const all = $$('img[data-photo]');
  all.forEach((img) => { if (img.loading !== 'lazy') settle(img); });
  const lazy = all.filter((img) => img.loading === 'lazy');
  if (!lazy.length) return;
  if (!('IntersectionObserver' in window)) { lazy.forEach(fetchNow); return; }
  const near = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { near.unobserve(e.target); fetchNow(e.target); }
  }), { rootMargin: '250% 250% 250% 250%' });
  lazy.forEach((img) => near.observe(img));
  if (slowNet) return;
  const go = () => {
    const mid = innerHeight / 2;
    const q = lazy.filter((img) => !img._ahead).map((img) => {
      const r = img.getBoundingClientRect();
      return { img, d: Math.abs(r.top + r.height / 2 - mid) };
    }).sort((a, b) => a.d - b.d);
    const next = () => { const j = q.shift(); if (j) fetchNow(j.img).then(() => setTimeout(next, 30)); };
    for (let k = 0; k < 4; k++) next();
  };
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 600 }) : (f) => setTimeout(f, 60);
  if (document.readyState === 'complete') idle(go);
  else addEventListener('load', () => idle(go), { once: true });
}
