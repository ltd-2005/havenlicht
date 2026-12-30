// usage: node scripts/perf/reveal-time.cjs <baseUrl> <label> [pages...]   (needs Playwright; serve dist with serve-gzip.cjs)
// How long a photo takes to be fully shown once it enters the screen. The page is read top to bottom in 450 px steps
// (desktop, no CPU throttle, photos cached by a first pass), and for every photo frame it records when it first
// crossed into view and when every reveal on it had finished: the block reveal (clip-path, scale, rise), the halftone
// print-in (dt-done) and the image fade (opacity 1). The halftone is kept on (headless trips the lite fallback).
const { chromium } = require('playwright');
const [base, label, ...pagesArg] = process.argv.slice(2);
const PAGES = pagesArg.length ? pagesArg : ['index.html', 'work/de-nachtpont.html', 'studio.html'];
const KEEP_DITHER = `{ const r = DOMTokenList.prototype.remove; DOMTokenList.prototype.remove = function (...a) { return r.apply(this, a.filter((x) => x !== 'dither')); }; }`;
const probe = () => {
  window.__rv = [];
  const busy = (fr) => {
    const host = fr.closest('[data-r]');
    const ph = fr.matches('.ph') ? fr : fr.querySelector('.ph');
    const img = ph && ph.querySelector('img');
    if (host) { const cs = getComputedStyle(host); if (cs.clipPath !== 'none' || cs.opacity !== '1' || cs.transform !== 'none') return true; }
    if (ph) { if (ph.classList.contains('dt') && !ph.classList.contains('dt-done')) return true; if (getComputedStyle(ph).transform !== 'none' && !ph.classList.contains('pan')) return true; }
    if (img && getComputedStyle(img).opacity !== '1') return true;
    return false;
  };
  window.__startReveal = () => {
    const frames = [...document.querySelectorAll('main .ph, footer .ph')].filter((f) => f.querySelector('img') && f.getClientRects().length && !f.closest('.hero, [data-film-hero], .mq, [data-hl-float], [data-circ-float], .fit-img:not(.is-on), .cr-track'));
    const rec = new Map();
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !rec.has(e.target)) rec.set(e.target, { t0: performance.now(), t1: null }); }), { threshold: 0.02 });
    frames.forEach((f) => io.observe(f));
    const loop = () => {
      const now = performance.now();
      rec.forEach((r, f) => { if (r.t1 === null && !busy(f)) { r.t1 = now; window.__rv.push(Math.round(r.t1 - r.t0)); } });
      if (window.__rvOn) requestAnimationFrame(loop);
    };
    window.__rvOn = true; requestAnimationFrame(loop);
  };
};
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader'] });
  for (const pg of PAGES) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
    await ctx.addInitScript(KEEP_DITHER);
    await ctx.addInitScript(probe);
    const warm = await ctx.newPage(); await warm.goto(base + pg, { waitUntil: 'load' }); await warm.waitForTimeout(1500);
    await warm.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
    await warm.waitForTimeout(3000); await warm.close(); // photos are now in the HTTP cache, so this measures motion, not download
    const p = await ctx.newPage();
    await p.goto(base + pg, { waitUntil: 'load' });
    await p.waitForTimeout(6500); // welcome + intro
    await p.evaluate(() => window.__startReveal());
    const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= H + 450; y += 450) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(400); }
    await p.waitForTimeout(3500);
    const v = (await p.evaluate(() => { window.__rvOn = false; return window.__rv; })).sort((a, c) => a - c);
    const q = (x) => v[Math.min(v.length - 1, Math.floor(v.length * x))];
    console.log(label, pg, JSON.stringify({ photos: v.length, median: q(0.5), p90: q(0.9), max: v[v.length - 1] }));
    await ctx.close();
  }
  await b.close();
})();
