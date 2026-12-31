// Declarative reveals: [data-split] heads, [data-r] blocks, [data-scrub] text, [data-parallax], [data-count].
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced, lowPower, $$, unset } from './env.js';
import { splitWords } from './split.js';
import { sweep } from './react.js';

const KINDS = {
  rise: { from: { y: 32, autoAlpha: 0 }, to: { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out' } },
  growUp: { from: { scaleY: 0, transformOrigin: '50% 100%' }, to: { scaleY: 1, duration: 1.2, ease: 'expo.out' } },
  dropTilt: { from: { y: 32, autoAlpha: 0 }, to: { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out' } },
};
// Blocks that hold a photo reveal twice as fast as text blocks (duration and stagger delay both halved).
const PHOTO_SPEED = 0.5;
const TF = ['transform'], TF_FADE = ['transform', 'opacity', 'visibility'];
const CLIPS = {
  clipUp: 'inset(100% 0% 0% 0%)',
  clipL: 'inset(0% 100% 0% 0%)',
  clipR: 'inset(0% 0% 0% 100%)',
  growIn: 'inset(14% 14% 14% 14%)',
};

export function initReveals(root = document) {
  // Heads: masked words rise in reading order, then a light sweep runs through the letters.
  $$('[data-split]', root).forEach((el) => {
    splitWords(el, { chars: el.hasAttribute('data-react') });
    if (reduced) { el.classList.add('is-revealed'); return; }
    const words = $$('.rw-in', el);
    gsap.set(words, { yPercent: 110 });
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => {
        gsap.to(words, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.04, onComplete: () => { unset(words, TF); el.classList.add('is-revealed'); } });
        if (el.hasAttribute('data-react')) gsap.delayedCall(0.5, () => sweep(el));
      },
    });
  });

  // Blocks
  $$('[data-r]', root).forEach((el) => {
    const kind = el.dataset.r;
    el.classList.add('r-ready');
    if (reduced || kind === 'none') return;
    const sibs = [...el.parentElement.children].filter((s) => s.hasAttribute('data-r'));
    const photo = el.matches('.ph') || !!el.querySelector('.ph');
    const sp = photo ? PHOTO_SPEED : 1;
    const delay = Math.min(sibs.indexOf(el), 5) * 0.09 * sp;
    if (CLIPS[kind]) {
      const ph = el.querySelector('.ph') || el;
      gsap.set(el, { clipPath: CLIPS[kind] });
      gsap.set(ph, { scale: 1.18 });
      ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: () => {
          gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1 * sp, ease: 'expo.out', delay, clearProps: 'clipPath' });
          gsap.to(ph, { scale: 1, duration: 1.5 * sp, ease: 'expo.out', delay, onComplete: () => unset([ph], TF) });
        },
      });
      return;
    }
    const k = KINDS[kind] || KINDS.rise;
    gsap.set(el, k.from);
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(el, { ...k.to, duration: k.to.duration * sp, delay, onComplete: () => unset([el], kind === 'growUp' ? TF : TF_FADE) }) });
  });

  // Paragraph lines: words are grouped by the line they sit on and each line rises out of its own mask.
  $$('[data-lines]', root).forEach((el) => {
    splitWords(el);
    el.classList.add('is-lines');
    if (reduced) { el.classList.add('is-revealed'); return; }
    const words = $$('.rw-in', el);
    gsap.set(words, { yPercent: 105 });
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => {
        let line = -1, top = null;
        words.forEach((w) => {
          const t = Math.round(w.parentElement.offsetTop);
          if (t !== top) { top = t; line += 1; }
          gsap.to(w, { yPercent: 0, duration: 1, ease: 'expo.out', delay: Math.min(line, 8) * 0.07 });
        });
        gsap.delayedCall(1.05 + Math.min(line, 8) * 0.07, () => { unset(words, TF); el.classList.add('is-revealed'); });
      },
    });
  });

  // Scrub-lit text: words go from dim to full as the paragraph crosses the screen; photo pills grow as the light reaches them.
  $$('[data-scrub]', root).forEach((el) => {
    splitWords(el);
    if (reduced) return;
    const units = $$('.rw, .pill', el);
    gsap.set(units, { opacity: 0.14 });
    const pills = $$('.pill', el);
    if (pills.length) gsap.set(pills, { scale: 0.2 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 52%', scrub: 0.6 } });
    units.forEach((u, i) => {
      tl.to(u, { opacity: 1, duration: 1, ease: 'none' }, i * 0.5);
      if (u.classList.contains('pill')) tl.to(u, { scale: 1, duration: 1.4, ease: 'back.out(1.7)' }, i * 0.5);
    });
  });

  // Parallax drift, gentle on phones.
  if (!reduced) {
    $$('[data-parallax]', root).forEach((el) => {
      const v = parseFloat(el.dataset.parallax) || 0.08;
      const amt = innerWidth < 900 ? v * 0.5 : v;
      gsap.fromTo(el, { yPercent: -amt * 100 }, { yPercent: amt * 100, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  // Count-ups keep their final text in the HTML; they only animate when motion is on.
  $$('[data-count]', root).forEach((el) => {
    const raw = el.textContent.trim();
    const m = raw.match(/^([\d.,]+)(.*)$/);
    if (!m || reduced) return;
    const end = parseFloat(m[1].replace(/,/g, ''));
    const dec = (m[1].split('.')[1] || '').length;
    const o = { v: 0 };
    el.textContent = (0).toFixed(dec) + m[2];
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 1.8, ease: 'expo.out', onUpdate: () => { el.textContent = o.v.toFixed(dec) + m[2]; }, onComplete: () => { el.textContent = raw; } }) });
  });
}
