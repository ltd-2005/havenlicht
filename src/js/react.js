// Letters that swell toward the pointer: weight, width and colour follow distance, eased so they settle like a focus pull.
import { gsap } from 'gsap';
import { finePointer, reduced, $$ } from './env.js';
import { splitWords } from './split.js';

const items = []; // { el, chars:[{s, cx, cy, p, t}], r }
let px = -9999, py = -9999, running = false, lastMove = 0;

// A letter and its mirror (the outline copy of the hero title) get the same value from the same line, so they can never differ.
// The is-p class switches the letter's transform on only while it is lit (see .rc in main.css).
function put(c, v) {
  const t = v.toFixed(3);
  const lit = v > 0;
  if (lit !== !!c.lit) { c.lit = lit; c.s.classList.toggle('is-p', lit); if (c.m) c.m.classList.toggle('is-p', lit); }
  c.s.style.setProperty('--p', t);
  if (c.m) c.m.style.setProperty('--p', t);
}

function measure(it) {
  const r = it.el.getBoundingClientRect();
  it.ox = r.left; it.oy = r.top;
  it.chars.forEach((c) => { const b = c.s.getBoundingClientRect(); c.cx = b.left + b.width / 2 - r.left; c.cy = b.top + b.height / 2 - r.top; });
  it.radius = Math.max(140, parseFloat(getComputedStyle(it.el).fontSize) * 1.25);
}

function frame() {
  let busy = false;
  const now = performance.now();
  const idle = now - lastMove > 1200;
  // Reads first, writes after: one layout per frame, however many headings are on screen.
  // A heading that is at rest and nowhere near the pointer is skipped without being measured. Once the pointer has
  // rested, nothing is measured at all: sweeps and fade-outs do not depend on where the heading is, and reading its
  // box during a scroll would force a layout right after the scroll tweens have written.
  const live = [];
  for (const it of items) {
    if (!it.visible || (idle && !it.sweep && !it.live)) continue;
    live.push([it, idle ? null : it.el.getBoundingClientRect()]);
  }
  for (const [it, r] of live) {
    const far = r && !it.sweep && !it.live && (px < r.left - it.radius || px > r.right + it.radius || py < r.top - it.radius || py > r.bottom + it.radius);
    if (far) continue;
    let any = false;
    for (const c of it.chars) {
      let target = 0;
      if (r) {
        const dx = r.left + c.cx - px, dy = r.top + c.cy - py;
        const d = Math.sqrt(dx * dx + dy * dy * 1.6);
        const k = Math.max(0, 1 - d / it.radius);
        target = k * k * (3 - 2 * k);
      }
      if (it.sweep) target = Math.max(target, it.sweepAt(c));
      const next = c.p + (target - c.p) * 0.16;
      if (Math.abs(next - c.p) > 0.002) { c.p = next; put(c, next); busy = true; any = true; }
      else if (c.p !== target && Math.abs(target - c.p) <= 0.002) { c.p = target; put(c, target); }
      if (c.p > 0.002) any = true;
    }
    it.live = any;
  }
  if (busy || now - lastMove < 1500 || items.some((i) => i.sweep)) requestAnimationFrame(frame);
  else running = false;
}
const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

// A wave that travels across the letters once, used on reveal and when the pointer rests (and on touch screens).
export function sweep(el, dur = 1.6) {
  const it = items.find((i) => i.el === el);
  if (!it || reduced) return;
  const w = it.el.getBoundingClientRect().width || 1;
  const o = { x: -0.3 };
  it.sweepAt = (c) => { const k = Math.max(0, 1 - Math.abs(c.cx / w - o.x) / 0.18); return k * k * (3 - 2 * k) * 0.85; };
  it.sweep = true;
  kick();
  gsap.to(o, { x: 1.3, duration: dur, ease: 'sine.inOut', onComplete: () => { it.sweep = false; kick(); } });
}

export function initReact() {
  $$('[data-react]').forEach((el) => {
    splitWords(el, { chars: true });
    if (reduced) return;
    const it = { el, chars: $$('.rc', el).map((s) => ({ s, p: 0 })), visible: false };
    items.push(it);
  });
  // Mirrors: a second copy of a heading whose letters follow the first copy's letters one to one.
  $$('[data-react-mirror]').forEach((m) => {
    splitWords(m, { chars: true });
    const src = items.find((it) => it.el.dataset.react === m.dataset.reactMirror);
    if (!src) return;
    $$('.rc', m).forEach((s, i) => { if (src.chars[i]) src.chars[i].m = s; });
  });
  if (reduced || !items.length) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { const it = items.find((i) => i.el === e.target); if (it) { it.visible = e.isIntersecting; if (e.isIntersecting) measure(it); } }));
  items.forEach((it) => io.observe(it.el));
  const remeasure = () => items.forEach((it) => it.visible && measure(it));
  addEventListener('resize', remeasure, { passive: true });
  if (finePointer) {
    addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; lastMove = performance.now(); kick(); }, { passive: true });
  }
  return { remeasure };
}
