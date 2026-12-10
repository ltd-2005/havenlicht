// One clock: GSAP's ticker drives Lenis, Lenis feeds ScrollTrigger. Native scroll under reduced motion and on touch.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced, $$ } from './env.js';

export function initSmooth() {
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.config({ force3D: true });
  let lenis = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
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
  initScrollbar(lenis);
  return { lenis, stop, start, to };
}

// Always-visible scrollbar: thumb follows the page, can be dragged, and the track can be clicked.
function initScrollbar(lenis) {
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
  const paint = () => { thumb.style.transform = `translateY(${((scrollY / max) * (track - th)).toFixed(1)}px)`; };
  const jump = (y) => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); };
  addEventListener('scroll', paint, { passive: true });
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
