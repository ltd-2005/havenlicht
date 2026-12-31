// Device and preference flags shared by every module.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const desktop = matchMedia('(min-width: 901px)');
const nav = navigator;
export const lowPower = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4 || !!(nav.connection && nav.connection.saveData);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// End-of-tween cleanup that only writes. GSAP's clearProps on a transform re-reads each element's computed style as
// it finishes (a forced style recalc per element, wedged between other tweens' writes, so a staggered heading paid
// one per word). This removes the inline values, tells GSAP to re-read next time, and never reads layout.
export function unset(els, props) {
  const tf = props.includes('transform');
  for (const e of els) {
    const s = e.style;
    for (const p of props) s.removeProperty(p);
    if (!tf) continue;
    if (s.translate === 'none') { s.removeProperty('translate'); s.removeProperty('scale'); s.removeProperty('rotate'); }
    if (e._gsap) e._gsap.uncache = 1;
  }
}
export const ease = { settle: 'expo.out', architect: 'power4.inOut', quiet: 'sine.inOut' };

// Focus trap for dialogs; returns a release function.
export function trapFocus(box, onClose) {
  const prev = document.activeElement;
  const sel = 'a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])';
  const key = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
    if (e.key !== 'Tab') return;
    const f = $$(sel, box).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', key);
  requestAnimationFrame(() => { const f = $$(sel, box)[0]; f && f.focus(); });
  return () => { document.removeEventListener('keydown', key); prev && prev.focus && prev.focus(); };
}

// Running SMPTE-style timecode at 25 fps, from page load.
const t0 = performance.now();
export function timecode() {
  const f = Math.floor((performance.now() - t0) / 40);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(f / 90000) % 24)}:${p(Math.floor(f / 1500) % 60)}:${p(Math.floor(f / 25) % 60)}:${p(f % 25)}`;
}
