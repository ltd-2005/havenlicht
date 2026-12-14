// Runs after `vite build` (npm run build calls it). Needs SITE_URL, the public address of the site ending in a
// slash, for example https://ltd-2005.github.io/havenlicht/ . Without it this script does nothing.
//
// 1. dist/sitemap.xml and dist/robots.txt, so search engines find every page.
// 2. dist/404.html gets root-relative links. GitHub Pages (and most hosts) serve 404.html at whatever address was
//    asked for, so a relative "./assets/x.css" would break on a missing page inside /work/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const raw = process.env.SITE_URL;
if (!raw) { console.log('postbuild: SITE_URL not set, skipping sitemap.xml, robots.txt and the 404 link fix.'); process.exit(0); }
const SITE = raw.replace(/\/?$/, '/');
const BASE = new URL(SITE).pathname; // "/havenlicht/" on GitHub Pages, "/" on a custom domain

// 1. sitemap + robots
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, '.pages.json'), 'utf8')).filter((p) => p !== '404.html');
const today = new Date().toISOString().slice(0, 10);
const urls = pages.map((p) => `  <url><loc>${SITE}${p === 'index.html' ? '' : p}</loc><lastmod>${today}</lastmod></url>`).join('\n');
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

// 2. 404 page: make every relative URL in src, href, srcset and imagesrcset start from the site root.
const local = (u) => !/^([a-z][a-z0-9+.-]*:|\/\/|\/|#|\{)/i.test(u);
const abs = (u) => (local(u) ? BASE + u.replace(/^\.\//, '') : u);
const f404 = path.join(DIST, '404.html');
if (fs.existsSync(f404)) {
  const html = fs.readFileSync(f404, 'utf8')
    .replace(/\b(src|href)="([^"]*)"/g, (m, a, u) => `${a}="${abs(u)}"`)
    .replace(/\b(srcset|imagesrcset)="([^"]*)"/g, (m, a, list) => `${a}="${list.split(',').map((s) => { const [u, ...d] = s.trim().split(/\s+/); return [abs(u), ...d].join(' '); }).join(', ')}"`);
  fs.writeFileSync(f404, html);
}
console.log(`postbuild: sitemap.xml (${pages.length} pages), robots.txt and 404 links for ${SITE}`);
