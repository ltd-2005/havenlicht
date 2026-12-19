// Four effects layered over the whole site:
// 1. Halftone: photos print themselves in as a dot screen that grows until it is solid; dark panels carry a halftone shade;
//    the footer shows a dot field that gathers around the cursor.
// 2. Cursor pan: photos drift a little against the cursor inside their frames; page titles shift on their own depth.
// 3. Scroll depth: big outlined words behind the type-only sections move slower than the page.
// 4. Kinetic type: headings lean and stretch with scroll speed, the outlined words widen as you scroll past them.
// Touch screens keep 1, 3 and 4 (lighter); reduced motion turns all of it off and shows plain photos.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { finePointer, reduced, $, $$ } from './env.js';
import { isLite } from './quality.js';

const PHOTOS = '.media .ph, .gal .ph, .ch-side-img .ph, .stack-img .ph, .hire-img .ph, .silo-img .ph, .fit-img .ph, .reel-img .ph, .fh-media .ph, .grow-img .ph, .foot-pan .ph, .cr-slide .ph, .person-card .ph';

// 1a. Halftone print-in
export function initHalftone() {
  if (reduced || isLite()) return; // lite: this device already struggled earlier in the visit (see quality.js)
  const els = $$(PHOTOS);
  els.forEach((el) => el.classList.add('dt'));
  document.documentElement.classList.add('dither');
  const done = (el) => { el.classList.add('dt-done'); el.classList.remove('dt-in'); };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target;
    el.classList.add('dt-in');
    el.addEventListener('animationend', () => done(el), { once: true });
    setTimeout(() => done(el), 2200); // never leave a photo half printed
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
}

// 1b. Footer dot field around the cursor (fine pointers), a slow drifting patch elsewhere.
export function initFootDots() {
  const f = $('[data-foot]');
  if (!f || reduced) return;
  f.classList.add('has-dots');
  // The dots live on their own empty layer, so moving their centre restyles that one element, not the whole footer.
  const dots = document.createElement('div');
  dots.className = 'foot-dots';
  dots.setAttribute('aria-hidden', 'true');
  f.prepend(dots);
  // the touch-screen drift only runs while the footer is on screen
  new IntersectionObserver(([e]) => dots.classList.toggle('is-on', e.isIntersecting)).observe(f);
  if (!finePointer) return;
  const o = { x: 50, y: 30 };
  const set = () => { dots.style.setProperty('--hx', `${o.x.toFixed(1)}%`); dots.style.setProperty('--hy', `${o.y.toFixed(1)}%`); };
  const xTo = gsap.quickTo(o, 'x', { duration: 0.9, ease: 'power3.out', onUpdate: set });
  const yTo = gsap.quickTo(o, 'y', { duration: 0.9, ease: 'power3.out', onUpdate: set });
  f.addEventListener('pointermove', (e) => {
    const r = f.getBoundingClientRect();
    xTo(((e.clientX - r.left) / r.width) * 100); yTo(((e.clientY - r.top) / r.height) * 100);
  }, { passive: true });
}

// 2. Cursor pan inside photo frames, and page titles on their own depth.
export function initCursorPan() {
  if (reduced || !finePointer) return;
  $$(PHOTOS).forEach((ph) => {
    if (ph.closest('[data-card3d], .foot-pan, .reel-img')) return; // these already move with the cursor
    const frame = ph.closest('.media, .gal-a, .gal-b, .ch-side-img, .stack-img, .hire-img, .silo-img, .fit-media, .fh-media, .grow-frame, .cr-slide, .person-card') || ph.parentElement;
    ph.classList.add('pan');
    let mx = 0, my = 0, queued = false;
    const write = () => { // one layout read and two writes per frame, however many pointer events came in
      queued = false;
      const r = frame.getBoundingClientRect();
      ph.style.setProperty('--px', `${((((mx - r.left) / r.width) - 0.5) * -2.4).toFixed(2)}%`);
      ph.style.setProperty('--py', `${((((my - r.top) / r.height) - 0.5) * -2.4).toFixed(2)}%`);
    };
    frame.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (!queued) { queued = true; requestAnimationFrame(write); } }, { passive: true });
    frame.addEventListener('pointerleave', () => { ph.style.setProperty('--px', '0%'); ph.style.setProperty('--py', '0%'); });
  });
  // Page titles: the title and the picture behind it sit at two depths.
  const heads = $$('.pagehead h1, .fh-title, .fh-media');
  if (!heads.length) return;
  const depth = (el) => (el.classList.contains('fh-media') ? -10 : 14);
  // The translate is written on the element itself, once per frame: a custom property set here would be inherited
  // by every letter span inside the title and restyle all of them on each pointer move.
  let nx = 0, ny = 0, queued = false;
  const write = () => {
    queued = false;
    heads.forEach((el) => { const d = depth(el); el.style.translate = `${(nx * d).toFixed(1)}px ${(ny * d * 0.6).toFixed(1)}px`; });
  };
  addEventListener('pointermove', (e) => {
    nx = e.clientX / innerWidth - 0.5; ny = e.clientY / innerHeight - 0.5;
    if (!queued) { queued = true; requestAnimationFrame(write); }
  }, { passive: true });
}

// 3 + 4. Outlined words behind the type-only sections: slower than the page, and wider the further you scroll.
export function initGhosts(smooth) {
  const gs = $$('[data-ghost]');
  if (finePointer) ghostHover(gs, smooth);
  if (reduced) { gs.forEach((g) => g.classList.add('is-still')); return; }
  gs.forEach((g) => {
    // Widening is a horizontal scale on the compositor (it used to animate font-stretch, which re-laid-out and
    // repainted these huge outlined glyphs on every scroll frame).
    gsap.fromTo(g, { yPercent: 40, scaleX: 0.78, transformOrigin: '100% 50%' }, {
      yPercent: -40, scaleX: 1.12, ease: 'none',
      scrollTrigger: { trigger: g.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
    });
  });
}

// 4. Headings lean and stretch with scroll speed, then settle.
export function initKinetic(lenis) {
  if (reduced) return;
  const heads = $$('.head-l, .head-xxl, .sc-h, .ch-h');
  const on = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? on.add(e.target) : on.delete(e.target))));
  heads.forEach((h) => { h.classList.add('kin'); io.observe(h); });
  let v = 0, last = '';
  const st = ScrollTrigger.create({ start: 0, end: 'max' });
  gsap.ticker.add(() => {
    const raw = lenis ? lenis.velocity : st.getVelocity() / 60;
    const target = Math.max(-1, Math.min(1, raw / 40));
    v += (target - v) * 0.12;
    if (Math.abs(v) < 0.002) v = 0;
    const val = v.toFixed(3);
    if (val === last) return;
    last = val;
    const sk = `skewX(${(v * -5).toFixed(2)}deg) scaleY(${(1 + Math.abs(v) * 0.12).toFixed(3)})`;
    // set the transform itself: an inherited custom property made every letter span in the heading restyle each frame
    on.forEach((h) => { h.style.transform = v === 0 ? '' : sk; });
  });
}

// Each letter of an outlined background word fills in while the pointer is over it. The words sit behind the content
// (pointer-events none), so the section listens instead and tests the pointer against each letter's box.
function ghostHover(gs, smooth) {
  const words = gs.map((g) => {
    const text = g.textContent;
    g.textContent = '';
    const letters = [...text].map((c) => { const s = document.createElement('span'); s.className = 'gl'; s.textContent = c; g.appendChild(s); return s; });
    return { g, host: g.parentElement, letters };
  });
  let cur = null, px = 0, py = 0, queued = false;
  const test = () => {
    queued = false;
    if (!cur) return;
    // all reads first, then the class writes, so one layout covers the whole word
    const hits = cur.letters.map((l) => { const r = l.getBoundingClientRect(); return px >= r.left && px <= r.right && py >= r.top && py <= r.bottom; });
    cur.letters.forEach((l, i) => { if (l.classList.contains('on') !== hits[i]) l.classList.toggle('on', hits[i]); });
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(test); } };
  words.forEach((w) => {
    w.host.addEventListener('pointermove', (e) => { cur = w; px = e.clientX; py = e.clientY; ask(); }, { passive: true });
    w.host.addEventListener('pointerleave', () => { w.letters.forEach((l) => l.classList.remove('on')); if (cur === w) cur = null; });
  });
  // the word drifts while the page scrolls under a resting pointer, so keep testing then
  const onScroll = () => { if (cur) ask(); };
  if (smooth && smooth.onScroll) smooth.onScroll(onScroll); else addEventListener('scroll', onScroll, { passive: true });
}

// Looping CSS animations (footer picture drift, light leak, REC dots, map ripples and pulse) stop while their section is
// off screen. A running animation marks the page's style as changed on every frame, wherever it is.
export function initOffPause() {
  const els = $$('[data-foot], [data-map]');
  if (reduced || !els.length) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-off', !e.isIntersecting)));
  els.forEach((el) => { el.classList.add('is-off'); io.observe(el); });
}
