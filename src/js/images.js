// Photos arrive before the scroll does, and the first screen arrives before anything else.
// 1. Every photo fades in over its tiny blurred preview once it has loaded and decoded, so nothing pops in.
// 2. Before a lazy photo starts, its sizes attribute is set to the frame's real width, capped at 2x sharpness
//    (a 3x phone gets the 2x file) with a 10% upscale allowance, so a frame never fetches a size nobody can see.
// 3. First screen first: photos whose frame is on screen start at once at high priority. The rest are held (their
//    srcset is parked in data-hold-srcset) until those have settled, or 2.5 s at most, so they never share the
//    bandwidth with what the visitor is looking at.
// 4. After that, anything within about two and a half screens (every direction, for the sideways film strip) loads
//    and keeps doing so while the page scrolls. After the page has loaded, every other photo follows, nearest first,
//    two at a time. Save-Data and 2G only get the near-screen part.
// 5. On a slow link (3G, under 3 Mbps reported, Save-Data) the first pass is 1x. Once everything is in, photos are
//    sharpened to 2x one at a time, nearest first. Skipped under Save-Data and 2G.
import { $$ } from './env.js';

const conn = navigator.connection || {};
const saveData = !!conn.saveData;
const veryslow = saveData || /2g/.test(conn.effectiveType || '');
const slowNet = veryslow || /3g/.test(conn.effectiveType || '') || (conn.downlink > 0 && conn.downlink < 3) || /[?&]slow\b/.test(location.search);
const dpr = devicePixelRatio || 1;
let sharpCap = slowNet ? 1 : 2; // pixel density cap for sizes; raised to 2 once a slow link has everything in
const HOLD = 'data-hold-srcset';

// Every photo is decoded before it fades in, so nothing is decoded in the middle of a scroll. The background queue
// below works two at a time with a pause between them, so the decodes never pile up on one frame.
const settle = (img, decode = true) => new Promise((res) => {
  const done = () => { img.classList.add('ok'); (decode && img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(res); };
  if (img.complete && img.naturalWidth) done();
  else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', () => { img.classList.add('ok'); res(); }, { once: true }); }
});

const frameWidth = (img) => {
  const frame = img.closest('.ph') || img.parentElement;
  let w = Math.ceil(frame.getBoundingClientRect().width || frame.offsetWidth || 0);
  // Silo panels grow when opened, so ask for the open width, not the narrow resting one.
  const row = img.closest('.silo-row');
  if (row && matchMedia('(min-width: 901px)').matches) w = Math.max(w, Math.ceil(row.offsetWidth * 0.46));
  return w;
};
// CSS px to ask for so the browser picks (frame width x min(dpr, cap)) x 0.9 pixels.
const sizesFor = (w) => `${Math.max(1, Math.round((w * 0.9 * Math.min(dpr, sharpCap)) / dpr))}px`;

function fitSizes(img) {
  const w = frameWidth(img);
  if (w < 8) return;
  const s = sizesFor(w);
  // The source goes first: if the img changed while the source still said "auto", the browser would start a bigger file.
  img.parentElement.querySelectorAll('source').forEach((x) => { x.sizes = s; });
  img.sizes = s;
}

// Which width the browser will take for this sizes value, so sharpening can skip photos that would not change.
const wanted = (img, s) => {
  const ext = /\.avif/.test(img.currentSrc) ? 'avif' : 'webp';
  const el = img.parentElement.querySelector(`source[type="image/${ext}"]`) || img;
  const list = (el.getAttribute('srcset') || '').split(',').map((x) => parseInt(x.trim().split(/\s+/)[1], 10)).filter(Boolean).sort((a, b) => a - b);
  const need = parseFloat(s) * dpr;
  return list.find((w) => w >= need) || list[list.length - 1];
};

const hold = (img) => {
  [img, ...img.parentElement.querySelectorAll('source')].forEach((el) => {
    if (el.hasAttribute('srcset')) { el.setAttribute(HOLD, el.getAttribute('srcset')); el.removeAttribute('srcset'); }
  });
  if (img.getAttribute('src')) { img.setAttribute('data-hold-src', img.getAttribute('src')); img.removeAttribute('src'); }
};
const release = (img) => {
  [...img.parentElement.querySelectorAll('source'), img].forEach((el) => {
    if (el.hasAttribute(HOLD)) { el.setAttribute('srcset', el.getAttribute(HOLD)); el.removeAttribute(HOLD); }
  });
  if (img.hasAttribute('data-hold-src')) { img.setAttribute('src', img.getAttribute('data-hold-src')); img.removeAttribute('data-hold-src'); }
};
const inView = (r) => r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
const onScreen = (img) => inView((img.closest('.ph') || img).getBoundingClientRect());

function fetchNow(img, high = false, decode = true) {
  if (img._ahead) return img._ahead;
  fitSizes(img);
  release(img);
  img.fetchPriority = high ? 'high' : 'low';
  img.loading = 'eager';
  img._ahead = settle(img, decode);
  return img._ahead;
}

// Copies made later (carousels, marquees) never went through settle(), so mark any photo that has loaded.
const markLoaded = (img) => { if (img.complete && img.naturalWidth) img.classList.add('ok'); else settle(img); };
document.addEventListener('load', (e) => { if (e.target.matches?.('img[data-photo]')) e.target.classList.add('ok'); }, true);
document.addEventListener('error', (e) => { if (e.target.matches?.('img[data-photo]')) e.target.classList.add('ok'); }, true);

let firstDone = Promise.resolve();
let manage = () => {};
const parked = new Set();

// Photos that are only shown after a hover (floating previews) wait until the visitor reaches for them,
// or until the page is quiet. They never compete with the first screen.
export function parkPhotos(root, wakeTarget) {
  const imgs = $$('img[data-photo]', root).filter((i) => !i._ahead);
  imgs.forEach((i) => { hold(i); i.loading = 'lazy'; parked.add(i); });
  let went = false;
  const go = () => { if (went) return; went = true; imgs.forEach((i) => { fetchNow(i, false, false); parked.delete(i); }); };
  wakeTarget && wakeTarget.addEventListener('pointerenter', go, { once: true, passive: true });
  if (!slowNet) firstDone.then(() => addEventListener('load', () => setTimeout(go, 3500), { once: true }));
  if (document.readyState === 'complete' && !slowNet) firstDone.then(() => setTimeout(go, 3500));
}

// Texture photos (CSS backgrounds) load once the first screen's photos are in; Chrome would otherwise fetch them at once.
const texOn = () => { if (!saveData) document.documentElement.classList.add('tex'); };

export function initPhotos() {
  setTimeout(texOn, 4500); // never later than this, whatever happens below
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    (n.matches('img[data-photo]') ? [n] : n.querySelectorAll('img[data-photo]:not(.ok)')).forEach((i) => {
      if (parked.has(i) || i.closest('[data-hl-float], [data-wk-float]')) return;
      if (i.hasAttribute('data-hold-src')) manage(i); // a copy of a held photo
      else markLoaded(i);
    });
  }))).observe(document.body, { childList: true, subtree: true });

  const all = $$('img[data-photo]');
  const eager = all.filter((img) => img.loading !== 'lazy').map((img) => settle(img));
  const lazy = all.filter((img) => img.loading === 'lazy');
  if (!lazy.length) { texOn(); return; }
  if (!('IntersectionObserver' in window)) { lazy.forEach((i) => fetchNow(i)); return; }

  // 1. Split: the photos on screen now start at once, the rest wait for them.
  const now = lazy.filter(onScreen);
  lazy.filter((i) => !now.includes(i)).forEach(hold);
  const timeout = new Promise((r) => setTimeout(r, 2500));
  const first = Promise.race([Promise.all([...eager, ...now.map((i) => fetchNow(i, true))]), timeout]);
  firstDone = first;
  first.then(texOn);

  // 2. Near the screen: as soon as the first screen is in, or at once if the photo is already in view (a jump).
  const near = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    near.unobserve(e.target);
    if (inView(e.boundingClientRect)) fetchNow(e.target, true); // the observer already measured it: no layout read
    else first.then(() => fetchNow(e.target));
  }), { rootMargin: '250% 250% 250% 250%' });
  manage = (img) => { if (!lazy.includes(img)) lazy.push(img); near.observe(img); };
  lazy.forEach((img) => near.observe(img));
  if (veryslow) return;

  // 3. The rest, nearest first, after the page has loaded.
  const go = () => {
    const mid = innerHeight / 2;
    const q = lazy.filter((img) => !img._ahead).map((img) => {
      const r = img.getBoundingClientRect();
      return { img, d: Math.abs(r.top + r.height / 2 - mid) };
    }).sort((a, b) => a.d - b.d);
    let running = 0;
    const next = () => {
      const j = q.shift();
      if (!j) { if (!running) sharpen(); return; }
      running++;
      fetchNow(j.img).then(() => setTimeout(() => { running--; next(); }, 60));
    };
    for (let k = 0; k < 2; k++) next();
  };
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 600 }) : (f) => setTimeout(f, 60);
  first.then(() => {
    if (document.readyState === 'complete') idle(go);
    else addEventListener('load', () => idle(go), { once: true });
  });

  // 4. Slow link: everything is in at 1x, so now raise it to 2x, one photo at a time, nearest first.
  async function sharpen() {
    if (!slowNet || sharpCap >= 2 || dpr <= 1) return;
    sharpCap = 2;
    const mid = innerHeight / 2;
    const list = lazy.filter((i) => i._ahead && i.naturalWidth).map((img) => {
      const r = img.getBoundingClientRect();
      return { img, d: Math.abs(r.top + r.height / 2 - mid) };
    }).sort((a, b) => a.d - b.d);
    for (const { img } of list) {
      const w = frameWidth(img);
      if (w < 8) continue;
      const s = sizesFor(w);
      if (wanted(img, s) === wanted(img, img.sizes || s)) { fitSizes(img); continue; }
      const done = new Promise((res) => { img.addEventListener('load', res, { once: true }); setTimeout(res, 4000); });
      fitSizes(img);
      await done;
      await new Promise((r) => setTimeout(r, 80));
    }
  }
}
