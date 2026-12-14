// Sanity checks on the built site in dist/ (run `npm run build` first, then `npm run check`).
// Fails (exit code 1) on: a link or image pointing at a file that is not in dist/, a page without a title,
// description or exactly one <h1>, an <img> without alt, or photos.json missing a photo that has a master.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
if (!fs.existsSync(DIST)) { console.error('check: no dist/ folder. Run npm run build first.'); process.exit(1); }

const problems = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const pages = walk(DIST).filter((f) => f.endsWith('.html'));
// Root-relative links (only the 404 page has them) can only be checked when SITE_URL says where the site lives.
const BASE = process.env.SITE_URL ? new URL(process.env.SITE_URL.replace(/\/?$/, '/')).pathname : null;

for (const file of pages) {
  const rel = path.relative(DIST, file);
  const html = fs.readFileSync(file, 'utf8');
  const say = (m) => problems.push(`${rel}: ${m}`);
  if (!/<html[^>]* lang="[a-z-]+"/i.test(html)) say('missing <html lang>');
  if (!/<title>[^<]+<\/title>/.test(html)) say('missing <title>');
  if (!/<meta name="description" content="[^"]+">/.test(html)) say('missing meta description');
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) say(`has ${h1} <h1> elements, expected 1`);
  for (const [, tag] of html.matchAll(/(<img\b[^>]*>)/g)) if (!/\balt="/.test(tag)) say(`<img> without alt: ${tag.slice(0, 80)}`);

  // Every local URL must exist in dist/.
  const urls = [
    ...[...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/\b(?:srcset|imagesrcset)="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+/)[0])),
  ];
  for (const u of new Set(urls)) {
    if (/^([a-z][a-z0-9+.-]*:|\/\/|#|data:)/i.test(u)) continue;
    const clean = u.split(/[?#]/)[0];
    if (!clean) continue;
    if (clean.startsWith('/') && !BASE) continue;
    const target = clean.startsWith('/')
      ? (clean.startsWith(BASE) ? path.join(DIST, clean.slice(BASE.length)) : null)
      : path.resolve(path.dirname(file), clean);
    if (!target || !fs.existsSync(target)) say(`broken link ${u}`);
  }
}

// Every photo master must have its web versions in photos.json (see scripts/make-photos.py).
const masters = path.join(ROOT, 'photos', 'masters');
const pj = path.join(ROOT, 'public', 'img', 'photos.json');
if (fs.existsSync(masters) && fs.existsSync(pj)) {
  const have = new Set(Object.keys(JSON.parse(fs.readFileSync(pj, 'utf8'))));
  const want = fs.readdirSync(masters).filter((f) => /\.(jpe?g|png)$/i.test(f)).map((f) => f.replace(/^\d+-/, '').replace(/\.\w+$/, ''));
  const missing = want.filter((k) => !have.has(k));
  if (missing.length) problems.push(`photos.json is missing ${missing.length} photo(s): ${missing.join(', ')}. Run python3 scripts/make-photos.py`);
}

if (problems.length) { console.error(`check: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log(`check: ${pages.length} pages OK, no broken links.`);
