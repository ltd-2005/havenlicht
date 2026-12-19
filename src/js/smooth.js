// One clock: GSAP's ticker drives Lenis, Lenis feeds ScrollTrigger. Native scroll under reduced motion and on touch.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced, $$ } from './env.js';

export function initSmooth() {
  ScrollTrigger.config({ ignoreMobileResize: true });
  // 'auto': an element is lifted onto its own GPU layer only while it moves and drops back afterwards. With true,
  // every word, letter and card GSAP ever touched kept a 3D transform (and a layer) for good, and the browser spent
  // several ms per frame sorting a few hundred layers.
  gsap.config({ force3D: 'auto' });
  let lenis = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    // Lenis runs first in each tick (prioritised), so it sets the scroll position while layout is still clean,
    // ScrollTrigger reads it straight after, and every tween writes after that: one layout per frame.
    gsap.ticker.add((t) => lenis.raf(t * 1000), false, true);
    gsap.ticker.lagSmoothing(0);
    // While Lenis glides, the browser's own scroll event would make ScrollTrigger run a second full update
    // (and a forced layout) per frame for a position it already has. Swallow it then; native scrolls still pass.
    addEventListener('scroll', (e) => { if (lenis.isScrolling === 'smooth') e.stopImmediatePropagation(); }, { capture: true, passive: true });
  }
  // Anything else that follows the scroll listens here: Lenis' event while it glides, the native one otherwise.
  const onScroll = (fn) => { if (lenis) lenis.on('scroll', fn); addEventListener('scroll', fn, { passive: true }); };
  const to = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: target === 0 ? 0 : -80, duration: 1.6, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
    else if (target === 0) window.scrollTo({ top: 0 });
    else target.scrollIntoView();
  };
  // In-page anchors glide instead of jumping.
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    if (id === 'main') return;
    const el = id === 'top' ? 0 : document.getElementById(id);
    if (el === null) return;
    e.preventDefault();
    to(el);
  }));
  // Scroll lock without touching overflow (overflow changes would move the layout): block the inputs instead.
  let locks = 0;
  const block = (e) => { if (e.target.closest && e.target.closest('input, textarea, [data-scroll-ok]')) return; e.preventDefault(); };
  const keys = (e) => { if (/^(Space| |ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key) && !(e.target.closest && e.target.closest('input, textarea, button, [contenteditable]'))) e.preventDefault(); };
  const stop = () => {
    if (locks++ > 0) return;
    lenis && lenis.stop();
    addEventListener('wheel', block, { passive: false });
    addEventListener('touchmove', block, { passive: false });
    addEventListener('keydown', keys);
  };
  const start = () => {
    if (locks === 0 || --locks > 0) return;
    lenis && lenis.start();
    removeEventListener('wheel', block);
    removeEventListener('touchmove', block);
    removeEventListener('keydown', keys);
  };
  initScrollbar(lenis, onScroll);
  return { lenis, stop, start, to, onScroll };
}

// Always-visible scrollbar: thumb follows the page, can be dragged, and the track can be clicked.
function initScrollbar(lenis, onScroll) {
  const bar = document.querySelector('.sbar');
  if (!bar) return;
  const thumb = bar.querySelector('.sbar-thumb');
  let th = 40, track = 0, max = 1;
  const measure = () => {
    track = bar.clientHeight;
    const doc = document.documentElement.scrollHeight;
    max = Math.max(1, doc - innerHeight);
    th = Math.max(40, track * (innerHeight / doc));
    thumb.style.height = `${th}px`;
    bar.hidden = doc <= innerHeight + 2;
    paint();
  };
  const jump = (y) => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); };
  let lastT = '';
  const paint = (e) => {
    const y = e && typeof e.scroll === 'number' ? e.scroll : scrollY; // Lenis passes its own position: no layout read
    const t = `translateY(${((y / max) * (track - th)).toFixed(1)}px)`;
    if (t !== lastT) { lastT = t; thumb.style.transform = t; }
  };
  onScroll(paint);
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  let drag = null;
  thumb.addEventListener('pointerdown', (e) => { e.preventDefault(); drag = { y: e.clientY, s: scrollY }; bar.classList.add('is-drag'); thumb.setPointerCapture(e.pointerId); });
  thumb.addEventListener('pointermove', (e) => { if (!drag) return; jump(drag.s + ((e.clientY - drag.y) / Math.max(1, track - th)) * max); });
  const end = () => { drag = null; bar.classList.remove('is-drag'); };
  thumb.addEventListener('pointerup', end); thumb.addEventListener('pointercancel', end);
  bar.addEventListener('pointerdown', (e) => {
    if (e.target === thumb) return;
    const r = bar.getBoundingClientRect();
    const y = ((e.clientY - r.top - th / 2) / Math.max(1, track - th)) * max;
    if (lenis) lenis.scrollTo(Math.max(0, Math.min(max, y)), { duration: 0.8 }); else scrollTo({ top: y, behavior: 'smooth' });
  });
  measure();
}
