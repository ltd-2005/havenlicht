// Pointer-driven chrome: rolling labels, magnetic buttons, the "Open / View" follow label and tilt cards.
import { gsap } from 'gsap';
import { finePointer, reduced, $, $$, clamp } from './env.js';

export function initRoll(root = document) {
  $$('[data-roll]', root).forEach((el) => {
    if (el.dataset.rolled) return;
    el.dataset.rolled = '1';
    const t = el.textContent.trim();
    el.innerHTML = `<span class="roll">${t}</span><span class="roll" aria-hidden="true">${t}</span>`;
  });
}

export function initMagnetic() {
  $$('[data-magnetic]').forEach((el) => {
    // fill grows from the side the pointer came in
    el.addEventListener('pointerenter', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', `${e.clientX - r.left}px`);
      el.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
    if (!finePointer || reduced) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo(clamp((e.clientX - (r.left + r.width / 2)) * 0.3, -18, 18));
      yTo(clamp((e.clientY - (r.top + r.height / 2)) * 0.4, -14, 14));
    });
    el.addEventListener('pointerleave', () => { gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, .4)' }); });
  });
}

export function initFollow() {
  if (!finePointer || reduced || innerWidth < 1024) return;
  const f = $('.follow'), label = $('.follow-label');
  if (!f) return;
  document.body.classList.add('has-follow');
  const xTo = gsap.quickTo(f, 'x', { duration: 0.45, ease: 'power3.out' });
  const yTo = gsap.quickTo(f, 'y', { duration: 0.45, ease: 'power3.out' });
  addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    if (t) { label.textContent = t.dataset.cursor; f.classList.add('is-on'); }
    else f.classList.remove('is-on');
  });
  document.addEventListener('pointerdown', () => f.classList.remove('is-on'));
}

export function initTilt(root = document) {
  if (!finePointer || reduced) return;
  $$('[data-tilt]', root).forEach((el) => {
    const gloss = document.createElement('span');
    gloss.className = 'tilt-gloss';
    gloss.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.appendChild(gloss);
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.7, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.7, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      ry((nx - 0.5) * 10); rx((0.5 - ny) * 8);
      gloss.style.setProperty('--gx', `${nx * 100}%`); gloss.style.setProperty('--gy', `${ny * 100}%`);
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

// 3D card: the frame turns toward the cursor, lifts, and a glare spot plus a soft sheen follow the pointer.
// Fine pointers only; touch screens and reduced motion keep the flat card.
export function initCard3D(root = document) {
  if (!finePointer || reduced) return;
  $$('[data-card3d]', root).forEach((el) => {
    const ph = el.querySelector('.ph');
    gsap.set(el, { transformPerspective: 800, transformOrigin: '50% 50%' });
    const q = (t, p, d = 0.6) => gsap.quickTo(t, p, { duration: d, ease: 'power3.out' });
    const rx = q(el, 'rotationX'), ry = q(el, 'rotationY'), z = q(el, 'z'), sc = q(el, 'scale');
    const px = q(ph, 'x', 0.9), py = q(ph, 'y', 0.9), ps = q(ph, 'scale', 0.9);
    let raf = 0, nx = 0.5, ny = 0.5;
    const set = (k, v) => el.style.setProperty(k, v);
    const paint = () => {
      raf = 0;
      ry((nx - 0.5) * 22); rx((0.5 - ny) * 18);
      px((0.5 - nx) * 18); py((0.5 - ny) * 18);
      set('--gx', `${(nx * 100).toFixed(1)}%`);
      set('--gy', `${(ny * 100).toFixed(1)}%`);
      set('--tx', `${((nx - 0.5) * 40).toFixed(1)}%`);
      set('--ty', `${((ny - 0.5) * 40).toFixed(1)}%`);
      set('--ga', `${(100 + nx * 40).toFixed(0)}deg`);
      set('--sx', `${((0.5 - nx) * 44).toFixed(0)}px`);
      set('--sy', `${(30 + (0.5 - ny) * 30).toFixed(0)}px`);
    };
    el.addEventListener('pointerenter', () => { el.classList.add('is-hot'); z(40); sc(1.03); ps(1.1); });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      nx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      ny = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-hot');
      rx(0); ry(0); z(0); sc(1); px(0); py(0); ps(1);
      el.style.removeProperty('--sx'); el.style.removeProperty('--sy');
    });
  });
}
