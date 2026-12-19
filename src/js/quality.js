// Adaptive quality: if the page keeps missing frames on this device, drop the costliest effect and remember it for
// the visit. It only ever steps down (no flapping back and forth).
// Lite turns off the halftone print-in on photos (they fade in plainly instead). Measured on the home page, the
// print-in was about 12% of the main-thread work during a scroll; nothing else costs as much for as little.
// Thresholds follow the ultimate-smooth playbook: a smoothed frame time above 24 ms (under about 40 fps) for a few
// seconds, counted only while the tab is visible and after a 2 s settle.
const KEY = 'hl-lite';
let lite = false;
try { lite = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked */ }

const apply = () => {
  document.documentElement.classList.remove('dither');
  document.documentElement.classList.add('lite');
};

export const isLite = () => lite;

export function startGovernor() {
  if (lite) { apply(); return; }
  let ema = 16.7, prev = performance.now(), settle = 120;
  const watch = (now) => {
    const dt = Math.min(100, now - prev);
    prev = now;
    if (!document.hidden && dt > 0) {
      ema += (dt - ema) * 0.06;
      if (settle > 0) settle--;
      else if (ema > 24) {
        lite = true;
        try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* storage blocked */ }
        apply();
        return;
      }
    }
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
  // a background tab returns with one huge gap: start counting again rather than reading it as a slow frame
  document.addEventListener('visibilitychange', () => { prev = performance.now(); settle = 30; });
}
