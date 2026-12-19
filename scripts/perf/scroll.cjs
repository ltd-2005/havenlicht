// usage: node scripts/perf/scroll.cjs <baseUrl> <label> [pages...]   (needs Playwright: npm i -D playwright)
// Scroll each page top to bottom (desktop: wheel notches through Lenis, phone: native scroll 16 px a frame) at 4x CPU throttle,
// record frame intervals from rAF, long tasks, per-section slow frames and CDP layout/style/script time.
const { chromium } = require('playwright');
const fs = require('fs');
const [base, label, ...pagesArg] = process.argv.slice(2);
const PAGES = pagesArg.length ? pagesArg : ['index.html', 'work.html', 'studio.html', 'contact.html', 'work/de-nachtpont.html'];
const VIEWS0 = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};
const VIEWS = process.env.VIEW ? { [process.env.VIEW]: VIEWS0[process.env.VIEW] } : VIEWS0;
const probe = () => {
  window.__f = { frames: [], sec: {}, lt: [], shift: 0 };
  let last = performance.now(), prevY = scrollY, on = false;
  window.__on = (v) => { on = v; last = performance.now(); };
  const sec = () => { const mid = innerHeight / 2;
    for (const el of document.querySelectorAll('main > section, main > div, header.hero, footer, [data-foot]')) {
      const r = el.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) return (el.id || String(el.className).split(' ')[0] || el.tagName).slice(0, 24); }
    return 'other'; };
  const loop = (now) => { const dt = now - last; last = now;
    if (on) { window.__f.frames.push(dt); const k = sec(); const s = window.__f.sec[k] || (window.__f.sec[k] = { n: 0, slow: 0, worst: 0 }); s.n++; if (dt > 34) s.slow++; s.worst = Math.max(s.worst, Math.round(dt)); }
    prevY = scrollY; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (window.__on && on) window.__f.lt.push(e.duration); })).observe({ type: 'longtask', buffered: false }); } catch (e) {}
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (on && !e.hadRecentInput) window.__f.shift += e.value; })).observe({ type: 'layout-shift' }); } catch (e) {}
};
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-gpu-rasterization'] });
  const out = {};
  for (const [vname, vopt] of Object.entries(VIEWS)) {
    for (const pg of PAGES) {
      const ctx = await b.newContext({ ...vopt, serviceWorkers: 'block' });
      await ctx.addInitScript(probe);
      if (process.env.INJECT) await ctx.addInitScript(process.env.INJECT);
      const p = await ctx.newPage();
      const cdp = await ctx.newCDPSession(p);
      await p.goto(base + pg, { waitUntil: 'load' });
      await p.waitForTimeout(6500); // 4 s welcome + lift + intro
      await cdp.send('Performance.enable');
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
      await p.evaluate(() => window.__on(true));
      const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const t0 = Date.now();
      if (vname === 'desktop') {
        await p.mouse.move(720, 450);
        // steady wheel: 100 px notches every 50 ms until the bottom (or 40 s)
        while ((await p.evaluate(() => scrollY)) < H - 5 && Date.now() - t0 < 40000) { await p.mouse.wheel(0, 100); await p.waitForTimeout(50); }
      } else {
        // native scroll as a finger flick would give it: 16 px per frame until the bottom (40 s cap)
        await p.evaluate((H) => new Promise((res) => { const t = performance.now(); const step = () => { scrollBy(0, 16); if (scrollY >= H - 5 || performance.now() - t > 40000) res(); else requestAnimationFrame(step); }; requestAnimationFrame(step); }), H);
      }
      await p.waitForTimeout(800);
      await p.evaluate(() => window.__on(false));
      const m1 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
      const f = await p.evaluate(() => window.__f);
      const fr = f.frames.slice(1).sort((a, b) => a - b);
      const sum = fr.reduce((a, b) => a + b, 0);
      const d = (k) => +((m1[k] - m0[k]) * 1000).toFixed(0);
      const r = {
        secs: +((Date.now() - t0) / 1000).toFixed(1), frames: fr.length,
        avg: +(sum / fr.length).toFixed(1), p95: +fr[Math.floor(fr.length * 0.95)].toFixed(1), worst: Math.round(fr[fr.length - 1]),
        over34: fr.filter((x) => x > 34).length, over50: fr.filter((x) => x > 50).length,
        tbt: Math.round(f.lt.reduce((a, x) => a + Math.max(0, x - 50), 0)), longtasks: f.lt.length,
        shift: +f.shift.toFixed(3),
        scriptMs: d('ScriptDuration'), layoutMs: d('LayoutDuration'), styleMs: d('RecalcStyleDuration'), taskMs: d('TaskDuration'),
        sections: f.sec,
      };
      out[`${vname} ${pg}`] = r;
      console.log(label, vname, pg, JSON.stringify({ ...r, sections: undefined }));
      await ctx.close();
    }
  }
  fs.writeFileSync(`scroll-${label}.json`, JSON.stringify(out, null, 1));
  await b.close();
})();
