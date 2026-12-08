// Page transitions between real HTML pages: an ink curtain rises with the destination name, the next page lifts it.
import { gsap } from 'gsap';
import { reduced, $, timecode } from './env.js';

const nameFor = (a) => {
  const t = a.querySelector('.reel-title, .wk-title, .fnext-title, .wk-row-t');
  if (t) return t.textContent.trim();
  const f = a.pathname.split('/').pop().replace('.html', '');
  return { '': 'Havenlicht', index: 'Havenlicht', work: 'Work', studio: 'Studio', contact: 'Contact' }[f] || a.textContent.trim().split('\n')[0];
};

export function initTransitions(smooth) {
  const curtain = $('.curtain'), title = $('.curtain-title'), tc = $('.curtain-tc');
  let busy = false;
  const tick = () => { tc.textContent = timecode(); };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || busy || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return;
    if (a.pathname === location.pathname && a.hash) return; // same-page anchor
    if (a.getAttribute('href').startsWith('mailto:') || a.getAttribute('href').startsWith('tel:')) return;
    e.preventDefault();
    busy = true;
    try { sessionStorage.setItem('hl-cut', '1'); } catch (err) { /* storage blocked: next page simply loads without the lift */ }
    title.textContent = nameFor(a);
    smooth.stop();
    gsap.ticker.add(tick);
    const go = () => { location.href = a.href; };
    if (reduced) { gsap.set(curtain, { visibility: 'visible', yPercent: 0, opacity: 0 }); gsap.to(curtain, { opacity: 1, duration: 0.15, onComplete: go }); return; }
    gsap.set(curtain, { visibility: 'visible', yPercent: 101 });
    gsap.timeline({ onComplete: go })
      .to(curtain, { yPercent: 0, duration: 0.8, ease: 'power4.inOut' })
      .from(title, { yPercent: 60, autoAlpha: 0, duration: 0.7, ease: 'expo.out' }, 0.35)
      .to({}, { duration: 0.15 });
  });

  // Back/forward cache: never come back to a closed curtain.
  addEventListener('pageshow', (e) => { if (e.persisted) { busy = false; gsap.set(curtain, { yPercent: 101, visibility: 'hidden', opacity: 1 }); smooth.start(); } });
}

// Called once fonts are in: lifts the curtain if we arrived through a transition, then plays the page intro.
export function lift(intro) {
  const root = document.documentElement;
  const curtain = $('.curtain'), title = $('.curtain-title');
  const cut = root.classList.contains('is-cut');
  try { sessionStorage.removeItem('hl-cut'); } catch (err) { /* ignore */ }
  if (!cut) { intro && intro(); return; }
  title.textContent = document.title.split(' | ')[0].replace(/ \(\d{4}\)$/, '').replace(', film studio in Rotterdam', '');
  gsap.set(curtain, { visibility: 'visible', yPercent: 0 });
  root.classList.remove('is-cut');
  if (reduced) { gsap.to(curtain, { opacity: 0, duration: 0.2, onComplete: () => gsap.set(curtain, { visibility: 'hidden', opacity: 1, yPercent: 101 }) }); intro && intro(); return; }
  gsap.timeline()
    .from(title, { yPercent: 40, autoAlpha: 0, duration: 0.6, ease: 'expo.out' })
    .to(curtain, { yPercent: -101, duration: 1, ease: 'power4.inOut', onComplete: () => gsap.set(curtain, { visibility: 'hidden', yPercent: 101 }) }, 0.35)
    .add(() => intro && intro(), 0.75);
}
