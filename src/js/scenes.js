// Scenes added in v3: marquees with photo pills, the dark zone colour shift, charts, the silo panels,
// the festival circuit preview, the footer reveal and the drawn map.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced, finePointer, $, $$ } from './env.js';

// ---------- marquees: every [data-marquee] runs on its own, faster with scroll, slower under the pointer ----------
export function initMarquees() {
  $$('[data-marquee]').forEach((tr) => {
    if (reduced) return;
    const base = parseFloat(tr.dataset.speed || 1), dir0 = parseFloat(tr.dataset.dir || 1);
    let w = 0, x = 0, vel = 0, dir = 1, hover = { v: 1 }, visible = false, sk = 0;
    const measure = () => { w = tr.firstElementChild.offsetWidth; };
    measure();
    new ResizeObserver(measure).observe(tr.firstElementChild);
    const set = gsap.quickSetter(tr, 'x', 'px');
    const skew = gsap.quickSetter(tr, 'skewX', 'deg');
    ScrollTrigger.create({
      trigger: tr, start: 'top bottom', end: 'bottom top',
      onToggle: (s) => { visible = s.isActive; },
      onUpdate: (s) => { vel = s.getVelocity(); if (vel) dir = vel > 0 ? 1 : -1; },
    });
    tr.addEventListener('pointerenter', () => gsap.to(hover, { v: 0.15, duration: 0.6, ease: 'power2.out' }));
    tr.addEventListener('pointerleave', () => gsap.to(hover, { v: 1, duration: 0.8, ease: 'power2.out' }));
    gsap.ticker.add((t, dt) => {
      if (!visible || !w) return;
      const speed = (0.05 * base + Math.min(Math.abs(vel) / 1800, 1.2)) * hover.v;
      x -= speed * Math.min(dt, 50) * dir * dir0;
      if (x <= -w) x += w;
      if (x > 0) x -= w;
      set(x);
      const target = Math.max(-5, Math.min(5, vel / -320));
      if (Math.abs(target - sk) > 0.01) { sk += (target - sk) * 0.1; skew(sk.toFixed(2)); }
      vel *= 0.94;
    });
  });
}

// ---------- dark zone: the background and text shift to night colours as the zone fills the screen, and back as it leaves ----------
export function initDarkZone() {
  $$('[data-dark-zone]').forEach((z) => {
    // two layers, both at the night amount, give exactly the old colour-mix plus texture: colour under, texture over
    const [night, tex] = ['dz-night', 'dz-tex'].map((c) => { const d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); return d; });
    z.prepend(night, tex);
    // z._dk is the current night amount (0 to 1); the nav reads it instead of computed style
    const set = (v) => {
      z._dk = v;
      const o = v.toFixed(3);
      night.style.opacity = o; tex.style.opacity = o;
      const on = v >= 0.5;
      if (on !== z.classList.contains('is-night')) z.classList.toggle('is-night', on);
    };
    if (reduced) { set(1); return; }
    let a = 0, b = 0;
    const paint = () => set(a * (1 - b));
    paint();
    ScrollTrigger.create({ trigger: z, start: 'top 85%', end: 'top 25%', scrub: true, onUpdate: (s) => { a = s.progress; paint(); }, onLeaveBack: () => { a = 0; paint(); } });
    ScrollTrigger.create({ trigger: z, start: 'bottom 75%', end: 'bottom 15%', scrub: true, onUpdate: (s) => { b = s.progress; paint(); } });
  });
}

// ---------- charts: bars grow, the line draws, dots pop ----------
export function initCharts() {
  $$('[data-bars]').forEach((c) => {
    const bars = $$('.bar-fill', c);
    if (reduced) { c.classList.add('is-in'); return; }
    gsap.set(bars, { scaleX: 0 });
    ScrollTrigger.create({
      trigger: c, start: 'top 82%', once: true,
      onEnter: () => { c.classList.add('is-in'); gsap.to(bars, { scaleX: 1, duration: 1.4, ease: 'expo.out', stagger: 0.07 }); },
    });
  });
  $$('[data-line]', document).forEach((c) => {
    const path = $('.lc-path', c), area = $('.lc-area', c), dots = $$('.lc-dot', c);
    if (reduced) return;
    gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(area, { opacity: 0 });
    gsap.set(dots, { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' });
    ScrollTrigger.create({
      trigger: c, start: 'top 80%', once: true,
      onEnter: () => {
        gsap.to(path, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' });
        gsap.to(area, { opacity: 1, duration: 1.2, delay: 0.8, ease: 'power1.out' });
        gsap.to(dots, { scale: 1, duration: 0.6, ease: 'back.out(2.4)', stagger: 0.15, delay: 0.2 });
      },
    });
  });
}

// ---------- the silo: panels widen on hover, focus or tap ----------
export function initSilo() {
  const row = $('[data-silo]');
  if (!row) return;
  const ps = $$('[data-silo-p]', row);
  const open = (p) => ps.forEach((x) => x.classList.toggle('is-open', x === p));
  ps.forEach((p) => {
    p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(p); });
    p.addEventListener('focus', () => open(p));
    p.addEventListener('click', () => open(p));
  });
}

// ---------- festival circuit: a preview follows the pointer with a little lag and tilt ----------
export function initCircuit() {
  const sec = $('[data-circuit]');
  if (!sec || !$('[data-circ-float]', sec)) return;
  const fl = $('[data-circ-float]', sec), stack = $('.circ-stack', fl), rows = $$('[data-circ]', sec);
  if (!finePointer || reduced) { fl.remove(); return; }
  const xTo = gsap.quickTo(fl, 'x', { duration: 0.7, ease: 'power3.out' });
  const yTo = gsap.quickTo(fl, 'y', { duration: 0.7, ease: 'power3.out' });
  const rTo = gsap.quickTo(fl, 'rotation', { duration: 0.9, ease: 'power3.out' });
  let lx = 0, on = false;
  const list = $('.circ-list', sec);
  list.addEventListener('pointermove', (e) => {
    xTo(e.clientX); yTo(e.clientY);
    rTo(Math.max(-10, Math.min(10, (e.clientX - lx) * 0.6))); lx = e.clientX;
  }, { passive: true });
  rows.forEach((r) => r.addEventListener('pointerenter', (e) => {
    const i = +r.dataset.circ;
    if (!on) { gsap.set(fl, { x: e.clientX, y: e.clientY }); on = true; }
    fl.classList.add('is-on');
    gsap.to(stack, { y: -i * fl.offsetHeight, duration: 0.7, ease: 'expo.out' });
  }));
  list.addEventListener('pointerleave', () => { fl.classList.remove('is-on'); on = false; rTo(0); });
}

// ---------- footer: an aperture opens over the footer as you reach the end of the page ----------
export function initFootReveal() {
  const f = $('[data-foot]');
  if (!f) return;
  const img = $('[data-foot-img]', f), lines = $$('[data-fb]', f);
  if (reduced) return;
  // The aperture is the footer's own clip-path, written directly: a custom property here was inherited by every
  // element in the footer and restyled all of them on each scroll frame.
  const tl = gsap.timeline({ scrollTrigger: { trigger: f, start: 'top bottom', end: 'top 15%', scrub: 0.6 } });
  if (img) tl.fromTo($('.foot-pan', img), { scale: 1.35 }, { scale: 1, ease: 'none' }, 0);
  tl.fromTo(f, { clipPath: 'circle(18% at 50% 0%)' }, { clipPath: 'circle(150% at 50% 0%)', ease: 'none' }, 0)
    .fromTo(lines[0], { xPercent: -40 }, { xPercent: 0, ease: 'none' }, 0)
    .fromTo(lines[1], { xPercent: 30 }, { xPercent: 0, ease: 'none' }, 0)
    .fromTo(lines[2], { xPercent: -25 }, { xPercent: 0, ease: 'none' }, 0);
  if (finePointer && img) {
    const pan = $('.foot-pan', img);
    const xTo = gsap.quickTo(pan, 'xPercent', { duration: 1.2, ease: 'power3.out' });
    const yTo = gsap.quickTo(pan, 'yPercent', { duration: 1.2, ease: 'power3.out' });
    img.addEventListener('pointermove', (e) => {
      const r = img.getBoundingClientRect();
      xTo(((e.clientX - r.left) / r.width - 0.5) * -4);
      yTo(((e.clientY - r.top) / r.height - 0.5) * -4);
    }, { passive: true });
    img.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  }
}

// ---------- contact map: streets draw, the metro and walking route follow, the pin drops ----------
export function initMap() {
  const box = $('[data-map]');
  if (!box) return;
  const svg = $('svg', box);
  // phones show a square crop around the silo so the labels stay readable
  const mq = matchMedia('(max-width: 760px)');
  const crop = () => {
    const vb = mq.matches ? [250, 40, 710, 560] : [0, 0, 1200, 600];
    svg.setAttribute('viewBox', vb.join(' '));
    // any label that would be cut by the crop is hidden instead
    $$('text', svg).forEach((t) => {
      const g = t.closest('g[transform]');
      const m = g && g.getAttribute('transform').match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/);
      const dx = m ? +m[1] : 0, dy = m ? +m[2] : 0;
      let b;
      try { b = t.getBBox(); } catch (e) { return; }
      const out = b.x + dx < vb[0] || b.x + dx + b.width > vb[0] + vb[2] || b.y + dy < vb[1] || b.y + dy + b.height > vb[1] + vb[3];
      t.style.visibility = mq.matches && out ? 'hidden' : '';
    });
  };
  crop(); mq.addEventListener('change', crop);
  if (reduced) { box.classList.add('is-in'); return; }
  const streets = $$('.m-streets path, .m-minor path', svg), metro = $('.m-metro', svg), route = $('.m-route', svg);
  const pin = $('[data-map-pin] path', svg), labels = $$('.m-labels text, .m-stn, .m-tag, .m-bridge, .m-compass, .m-scale', svg);
  gsap.set([...streets, metro, route], { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set($$('.m-blocks rect', svg), { opacity: 0 });
  gsap.set(labels, { opacity: 0 });
  gsap.set(pin, { y: -60, opacity: 0 });
  ScrollTrigger.create({
    trigger: box, start: 'top 75%', once: true,
    onEnter: () => {
      box.classList.add('is-in');
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.to($$('.m-blocks rect', svg), { opacity: 1, duration: 0.8, stagger: { each: 0.002, from: 'random' } }, 0)
        .to(streets, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.03 }, 0.1)
        .to(metro, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0.6)
        .to(labels, { opacity: 1, duration: 0.8, stagger: 0.03 }, 0.9)
        .to(pin, { y: 0, opacity: 1, duration: 0.9, ease: 'back.out(2)' }, 1.4)
        .to(route, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 1.8);
    },
  });
  if (finePointer) {
    const layers = $$('.m-blocks, .m-labels', svg);
    const tos = layers.map((l) => [gsap.quickTo(l, 'x', { duration: 1, ease: 'power3.out' }), gsap.quickTo(l, 'y', { duration: 1, ease: 'power3.out' })]);
    box.addEventListener('pointermove', (e) => {
      const r = box.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      tos.forEach(([x, y], i) => { x(nx * (i ? -6 : 4)); y(ny * (i ? -6 : 4)); });
    }, { passive: true });
  }
}
