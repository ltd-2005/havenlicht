// Photos arrive before the scroll does.
// 1. Every photo fades in over its tiny blurred preview once it has loaded and decoded, so nothing pops in.
// 2. Before a lazy photo starts, its sizes attribute is set to the frame's real width, so a small frame never fetches a big file.
// 3. Anything within about two and a half screens (in every direction, for the sideways film strip) loads at once and
//    keeps doing so while the page scrolls. After the page has loaded, every other photo on the page follows, nearest first,
//    four at a time, while the visitor is still reading the top. Save-Data and 2G only get the near-screen part.
import { $$ } from './env.js';

const slowNet = (() => { const c = navigator.connection || {}; return !!c.saveData || /2g/.test(c.effectiveType || ''); })();

// Every photo is decoded before it fades in, so nothing is decoded in the middle of a scroll. The background queue
// below works two at a time with a pause between them, so the decodes never pile up on one frame.
const settle = (img, decode = true) => new Promise((res) => {
  const done = () => { img.classList.add('ok'); (decode && img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(res); };
  if (img.complete && img.naturalWidth) done();
  else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', () => { img.classList.add('ok'); res(); }, { once: true }); }
});

function fitSizes(img) {
  const frame = img.closest('.ph') || img.parentElement;
  let w = Math.ceil(frame.getBoundingClientRect().width || frame.offsetWidth || 0);
  // Silo panels grow when opened, so ask for the open width, not the narrow resting one.
  const row = img.closest('.silo-row');
  if (row && matchMedia('(min-width: 901px)').matches) w = Math.max(w, Math.ceil(row.offsetWidth * 0.46));
  if (w < 8) return;
  const s = `${w}px`;
  img.sizes = s;
  img.parentElement.querySelectorAll('source').forEach((x) => { x.sizes = s; });
}

function fetchNow(img, decode = true) {
  if (img._ahead) return img._ahead;
  fitSizes(img);
  img.loading = 'eager';
  img._ahead = settle(img, decode);
  return img._ahead;
}

// Copies made later (carousels, marquees) never went through settle(), so mark any photo that has loaded.
const markLoaded = (img) => { if (img.complete && img.naturalWidth) img.classList.add('ok'); else settle(img); };
document.addEventListener('load', (e) => { if (e.target.matches?.('img[data-photo]')) e.target.classList.add('ok'); }, true);
document.addEventListener('error', (e) => { if (e.target.matches?.('img[data-photo]')) e.target.classList.add('ok'); }, true);

export function initPhotos() {
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    (n.matches('img[data-photo]') ? [n] : n.querySelectorAll('img[data-photo]:not(.ok)')).forEach(markLoaded);
  }))).observe(document.body, { childList: true, subtree: true });
  const all = $$('img[data-photo]');
  all.forEach((img) => { if (img.loading !== 'lazy') settle(img); });
  const lazy = all.filter((img) => img.loading === 'lazy');
  if (!lazy.length) return;
  if (!('IntersectionObserver' in window)) { lazy.forEach((i) => fetchNow(i)); return; }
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
    const next = () => { const j = q.shift(); if (j) fetchNow(j.img).then(() => setTimeout(next, 60)); };
    for (let k = 0; k < 2; k++) next();
  };
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 600 }) : (f) => setTimeout(f, 60);
  if (document.readyState === 'complete') idle(go);
  else addEventListener('load', () => idle(go), { once: true });
}
