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
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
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
  return { lenis, stop: () => lenis && lenis.stop(), start: () => lenis && lenis.start(), to };
}
