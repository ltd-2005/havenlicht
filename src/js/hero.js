// Home hero: layered sky, title, faint wordmark and camera that move with the pointer at different depths,
// a live camera HUD (timecode, T-stop from pointer x, focus distance from pointer y) and a load-in sequence.
import { gsap } from 'gsap';
import { finePointer, reduced, $, $$, timecode } from './env.js';
import { sweep } from './react.js';

export function initHero() {
  const hero = $('[data-hero]');
  if (!hero) return null;
  const layers = $$('[data-depth]', hero).map((el) => ({ el, d: parseFloat(el.dataset.depth), x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' }) }));
  const cam = $('[data-cam]', hero);
  const tc = $('[data-tc]', hero), fs = $('[data-fstop]', hero), fo = $('[data-focus]', hero), cross = $('.hud-cross', hero);
  const stops = ['T1.4', 'T2', 'T2.8', 'T4', 'T5.6', 'T8', 'T11', 'T16'];
  let visible = true, nx = 0, ny = 0, lastStop = '', lastFocus = '';

  const rotY = gsap.quickTo(cam, 'rotationY', { duration: 1.4, ease: 'power3.out' });
  const rotX = gsap.quickTo(cam, 'rotationX', { duration: 1.4, ease: 'power3.out' });
  gsap.set(cam, { transformPerspective: 1400, transformOrigin: '50% 60%' });

  const apply = () => {
    layers.forEach((l) => { l.x(-nx * l.d * 1.1); l.y(-ny * l.d * 0.6); });
    rotY(nx * 9); rotX(-ny * 6);
    const s = stops[Math.round(((nx + 1) / 2) * (stops.length - 1))];
    if (s !== lastStop) { fs.textContent = s; lastStop = s; }
    const f = (0.8 + Math.pow((ny + 1) / 2, 2) * 11.2).toFixed(1);
    if (f !== lastFocus) { fo.textContent = f; lastFocus = f; }
    cross.style.setProperty('--cx', `${(nx * 40).toFixed(1)}px`);
    cross.style.setProperty('--cy', `${(ny * 30).toFixed(1)}px`);
  };

  if (!reduced) {
    if (finePointer) {
      hero.addEventListener('pointermove', (e) => { nx = (e.clientX / innerWidth) * 2 - 1; ny = (e.clientY / innerHeight) * 2 - 1; apply(); }, { passive: true });
      hero.addEventListener('pointerleave', () => { nx = 0; ny = 0; apply(); });
    } else {
      // touch screens: a slow idle drift so the layers still breathe
      gsap.ticker.add(() => { if (!visible) return; const t = performance.now() / 1000; nx = Math.sin(t * 0.35) * 0.45; ny = Math.cos(t * 0.27) * 0.3; apply(); });
    }
    // scroll: layers part at different speeds as the hero leaves
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hero-title', { yPercent: 38, ease: 'none' }, 0)
      .to(cam, { yPercent: -28, ease: 'none' }, 0)
      .to('.hero-sky', { yPercent: 10, ease: 'none' }, 0)
      .to('.hero-wm', { yPercent: -30, ease: 'none' }, 0)
      .to('.hero-polaroid', { yPercent: -60, rotation: -16, ease: 'none' }, 0)
      .to('.hero-side, .hero-rec, .hud-cross', { autoAlpha: 0, ease: 'none', duration: 0.5 }, 0);
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; hero.classList.toggle('is-off', !visible); }).observe(hero); // the sky stops drifting when the hero is off screen
  let lastTc = '';
  gsap.ticker.add(() => { if (!visible) return; const t = timecode(); if (t !== lastTc) { tc.textContent = t; lastTc = t; } });

  // idle letter sweep every few seconds when nobody is moving the pointer
  const title = $('[data-react="hero"]', hero); // the outline copy ([data-react-mirror]) follows this one letter by letter
  const titles = [title];
  let idleT;
  const idle = () => { clearTimeout(idleT); idleT = setTimeout(() => { if (visible) titles.forEach((t) => sweep(t, 2.2)); idle(); }, 6500); };
  if (!reduced) { hero.addEventListener('pointermove', idle, { passive: true }); idle(); }

  return function intro() {
    if (reduced) { gsap.set('[data-hero-in]', { opacity: 1 }); return; }
    const chars = $$('.ht .rc', hero);
    const per = chars.length / 2; // solid letters first, then their outline twins: both copies share one stagger so twins always start together
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    // Pictures (sky, clouds, camera, polaroid) reveal twice as fast as the type around them.
    tl.from('.hero-sky', { scale: 1.18, duration: 1.2 }, 0)
      .from('.hero-clouds', { autoAlpha: 0, scale: 1.1, duration: 1.1, stagger: 0.1 }, 0)
      .from(chars, { yPercent: 110, rotate: 6, autoAlpha: 0, duration: 1.3, stagger: (i) => (i % per) * 0.05 }, 0.15)
      .from('.hero-lines i:first-child', { scaleX: 0, duration: 1.6, ease: 'power4.inOut' }, 0.1)
      .from('.hero-lines i:not(:first-child)', { scaleY: 0, duration: 1.6, ease: 'power4.inOut', stagger: 0.1 }, 0.25)
      .from('.hero-wm', { yPercent: 40, autoAlpha: 0, duration: 2 }, 0.3)
      .from(cam, { yPercent: 18, scale: .9, rotation: -6, autoAlpha: 0, duration: 0.9 }, 0.225)
      .to('[data-hero-in]:not(.hero-polaroid)', { opacity: 1, duration: 1, stagger: 0.12 }, 0.9)
      .from('[data-hero-in]:not(.hero-polaroid)', { y: 30, duration: 1.2, stagger: 0.12 }, 0.9)
      .to('.hero-polaroid', { opacity: 1, duration: 0.5 }, 0.45)
      .from('.hero-polaroid', { yPercent: 60, rotation: 14, duration: 0.8, ease: 'back.out(1.4)' }, 0.5)
      .add(() => titles.forEach((t) => sweep(t, 1.8)), 1.4);
    return tl;
  };
}

// Film pages: the cover settles on load, then sinks and darkens as the story sheet slides over it.
export function initFilmHero() {
  const fh = $('[data-film-hero]');
  if (!fh) return null;
  if (!reduced) {
    gsap.timeline({ scrollTrigger: { trigger: fh, start: 'top top', end: 'bottom top', scrub: true } })
      .to('[data-fh-media]', { yPercent: 22, scale: 1.06, ease: 'none' }, 0)
      .to('.fh-scrim', { opacity: 1.6, ease: 'none' }, 0)
      .to('.fh-copy', { yPercent: -30, autoAlpha: 0.2, ease: 'none' }, 0);
  }
  return function intro() {
    if (reduced) { gsap.set('[data-hero-in]', { opacity: 1 }); return; }
    const title = $('.fh-title', fh);
    const chars = $$('.rc', title);
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    // the cover photo reveals twice as fast as the title
    tl.from('[data-fh-media]', { scale: 1.2, duration: 1.1 }, 0)
      .from('[data-fh-media]', { clipPath: 'inset(12% 12% 12% 12%)', duration: 0.7, ease: 'power4.inOut' }, 0)
      .from(chars, { yPercent: 110, rotate: 6, autoAlpha: 0, duration: 1.2, stagger: 0.045 }, 0.4)
      .to('[data-hero-in]', { opacity: 1, duration: 1, stagger: 0.12 }, 0.9)
      .from('[data-hero-in]', { y: 24, duration: 1.1, stagger: 0.12 }, 0.9)
      .add(() => sweep(title, 1.6), 1.4);
    return tl;
  };
}
