// usage: node scripts/perf/slow.cjs <baseUrl> <label> [pages...]   (needs Playwright; serve dist with serve-gzip.cjs)
// 2 Mbps / 150 ms, cache off, workers blocked. Records when every photo on the first screen has loaded (class ok),
// when the welcome screen lifts, and bytes by type until then and in the first 15 s.
const { chromium } = require('playwright');
const [base, label, ...pagesArg] = process.argv.slice(2);
const PAGES = pagesArg.length ? pagesArg : ['index.html', 'work/de-nachtpont.html'];
const VIEWS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};
(async () => {
  const b = await chromium.launch();
  for (const [vn, vo] of Object.entries(VIEWS)) for (const pg of PAGES) {
    const ctx = await b.newContext({ ...vo, serviceWorkers: 'block' });
    const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
    await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 2e6 / 8, uploadThroughput: 1e6 / 8 });
    const types = new Map(); const bytes = []; const t0 = Date.now();
    cdp.on('Network.responseReceived', (e) => types.set(e.requestId, e.type));
    cdp.on('Network.loadingFinished', (e) => bytes.push({ t: Date.now() - t0, type: types.get(e.requestId) || '?', n: e.encodedDataLength }));
    await p.goto(base + pg, { waitUntil: 'commit' });
    let firstAll = null, lift = null;
    while (Date.now() - t0 < 30000) {
      const s = await p.evaluate(() => {
        const on = [...document.querySelectorAll('img[data-photo]')].filter((i) => { const r = (i.closest('.ph') || i).getBoundingClientRect(); return r.width > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && getComputedStyle(i).visibility !== 'hidden'; });
        return { n: on.length, ok: on.filter((i) => i.classList.contains('ok') && i.naturalWidth).length, welcome: document.documentElement.classList.contains('is-welcome') };
      }).catch(() => null);
      const t = Date.now() - t0;
      if (s && s.n && s.ok === s.n && firstAll === null) firstAll = t;
      if (s && !s.welcome && lift === null && t > 500) lift = t;
      if (firstAll !== null && lift !== null && t > 15000) break;
      await p.waitForTimeout(250);
    }
    const sum = (f) => Math.round(bytes.filter(f).reduce((a, x) => a + x.n, 0) / 1024);
    const until = firstAll || 30000;
    console.log(label, vn, pg, JSON.stringify({ firstScreenPhotos_s: firstAll && +(firstAll / 1000).toFixed(1), welcomeLift_s: lift && +(lift / 1000).toFixed(1),
      kbBeforeFirstScreen: sum((x) => x.t <= until), imgKbBefore: sum((x) => x.t <= until && x.type === 'Image'), kb15s: sum((x) => x.t <= 15000), imgKb15s: sum((x) => x.t <= 15000 && x.type === 'Image') }));
    await ctx.close();
  }
  await b.close();
})();
