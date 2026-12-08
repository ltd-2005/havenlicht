// Welcome screen: a four-second film leader (4, 3, 2, 1) shown on every full page load, reloads included.
// In-site page changes keep their own curtain instead. Resolves when the screen starts to lift.
import { gsap } from 'gsap';
import { reduced, $, $$ } from './env.js';

export const WELCOME_MS = 4000;

export function runWelcome(smooth) {
  const root = document.documentElement;
  const el = $('[data-welcome]');
  if (!el || !root.classList.contains('is-welcome')) return Promise.resolve();
  smooth && smooth.stop();
  const t0 = 0; // performance.now() counts from the start of this page load
  const n = $('[data-wl-n]', el), tc = $('[data-wl-tc]', el), sweep = $('.wl-sweep', el), bar = $('.wl-bar i', el);
  const chars = $$('.wl-ch', el);
  const pad = (v) => String(v).padStart(2, '0');
  let last = -1;
  const tick = () => {
    const ms = Math.min(WELCOME_MS, performance.now() - t0);
    const sec = Math.floor(ms / 1000), fr = Math.floor((ms % 1000) / 40);
    tc.textContent = `00:00:${pad(sec)}:${pad(fr)}`;
    const digit = Math.max(1, 4 - sec);
    if (digit !== last) {
      last = digit; n.textContent = digit;
      if (!reduced) gsap.fromTo(n, { scale: 1.25, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'expo.out' });
    }
    sweep.style.setProperty('--s', ((ms % 1000) / 1000).toFixed(3));
    bar.style.transform = `scaleX(${(ms / WELCOME_MS).toFixed(4)})`;
  };
  gsap.ticker.add(tick);
  if (!reduced) {
    gsap.from(chars, { yPercent: 110, duration: 1.4, stagger: 0.06, ease: 'expo.out', delay: 0.2 });
    gsap.from('.wl-line, .wl-top', { autoAlpha: 0, y: 16, duration: 1, stagger: 0.1, ease: 'expo.out', delay: 0.5 });
    gsap.from('.wl-leader', { scale: 0.8, autoAlpha: 0, duration: 1.2, ease: 'expo.out' });
  }
  return new Promise((resolve) => {
    setTimeout(() => {
      const done = () => { gsap.ticker.remove(tick); el.remove(); };
      root.classList.remove('is-welcome');
      // keep it on screen while it leaves (is-welcome no longer shows it)
      el.style.display = 'block';
      smooth && smooth.start();
      if (reduced) { gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: done }); resolve(); return; }
      gsap.timeline({ onComplete: done })
        .to(chars, { yPercent: -110, duration: 0.7, stagger: 0.03, ease: 'power3.in' }, 0)
        .to('.wl-leader, .wl-line, .wl-top, .wl-bar', { autoAlpha: 0, y: -30, duration: 0.5, ease: 'power2.in' }, 0)
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'power4.inOut' }, 0.35);
      setTimeout(resolve, 650);
    }, Math.max(0, WELCOME_MS - performance.now()));
  });
}
