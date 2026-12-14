// Generates every HTML page from src/data.js so all content is real HTML (fast, indexable, works without JS).
// Run: node scripts/gen.mjs   (npm run dev / npm run build call it for you)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { studio, films, team, disciplines, facilities, history, quotes, festivals, faq, enquiryTypes, selections, headcount, circuit, journal } from '../src/data.js';

// Emphasis markup in the copy: **x** is bold in the accent colour, __x__ is bold only.
const md = (v) => (typeof v === 'string'
  ? v.replace(/\*\*(.+?)\*\*/g, '<strong class="k">$1</strong>').replace(/__(.+?)__/g, '<strong class="b">$1</strong>')
  : Array.isArray(v) ? v.map(md) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, md(b)])) : v);
const plain = (v) => String(v).replace(/<[^>]+>/g, '');
films.forEach((f, i) => { films[i] = md(f); });
quotes.forEach((q, i) => { quotes[i] = md(q); });
journal.forEach((j, i) => { journal[i] = md(j); });

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMG_DIR = path.join(ROOT, 'public', 'img');
// Public address of the site, ending in a slash (set in .github/workflows/*.yml). Used for absolute share-card
// links, canonical URLs, sitemap.xml and the 404 page. Builds without it still work, minus those extras.
const SITE_URL = (process.env.SITE_URL || '').replace(/\/?$/, (m) => (process.env.SITE_URL ? '/' : ''));

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (name) => {
  const svg = fs.readFileSync(path.join(ROOT, 'node_modules/@phosphor-icons/core/assets/regular', `${name}.svg`), 'utf8');
  return svg.replace('<svg ', '<svg class="ico" aria-hidden="true" focusable="false" ');
};
const I = { arrow: icon('arrow-up-right'), right: icon('arrow-right'), left: icon('arrow-left'), play: icon('play'), plus: icon('plus'), x: icon('x'), list: icon('list'), grid: icon('grid-four') };

// Real photo if one exists in public/img (any of these extensions), otherwise a tinted placeholder.
const EXT = ['avif', 'webp', 'jpg', 'jpeg', 'png'];
// A photo may be saved as key.ext or with its prompt number in front (5-footer-maas.jpg): the number is ignored.
const imgFiles = fs.existsSync(IMG_DIR) ? fs.readdirSync(IMG_DIR) : [];
const imgFile = (key) => {
  for (const e of EXT) {
    const hit = imgFiles.find((f) => f === `${key}.${e}` || new RegExp(`^\\d+-${key}\\.${e}$`).test(f));
    if (hit) return hit;
  }
  return null;
};
// Web photos built by scripts/make-photos.py: AVIF and WebP at several widths, with a tiny preview and two tints each.
const PHOTOS = fs.existsSync(path.join(IMG_DIR, 'photos.json')) ? JSON.parse(fs.readFileSync(path.join(IMG_DIR, 'photos.json'), 'utf8')) : {};
const srcset = (key, ext) => PHOTOS[key][ext === 'webp' ? 'webp' : 'widths'].map((w) => `{{R}}img/photos/${key}-${w}.${ext} ${w}w`).join(', ');
const midWidth = (key) => { const ws = PHOTOS[key].widths; return ws.find((w) => w >= 800) || ws[ws.length - 1]; };
let preloads = []; // eager photos of the page being built, preloaded from <head>
function picture(key, alt, { eager = false, sizes = '(max-width: 900px) 100vw, 60vw', cls = '' } = {}) {
  const P = PHOTOS[key];
  if (eager) preloads.push({ key, sizes });
  return `<picture><source type="image/avif" srcset="${srcset(key, 'avif')}" sizes="${sizes}"><source type="image/webp" srcset="${srcset(key, 'webp')}" sizes="${sizes}"><img${cls ? ` class="${cls}"` : ''} src="{{R}}img/photos/${key}-${PHOTOS[key].webp[0]}.webp" alt="${esc(alt)}" width="${P.w}" height="${P.h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" data-photo></picture>`;
}
const slots = []; // collected for public/img/SLOTS.md
let curPage = ''; const where = {};
const shown = {}; // how many times each photo appears across all pages
const uses = {}; // every shape each slot is shown in, for docs/image-uses.json and the prompt builder
function ph(key, label, tints, ratio = '3/2', { eager = false, alt, tag = 'div', sizes: sz } = {}) {
  shown[key] = (shown[key] || 0) + 1; (where[key] ??= []).push(curPage);
  (uses[key] ??= []).includes(ratio) || uses[key].push(ratio);
  if (!slots.find((s) => s.key === key)) slots.push({ key, label, ratio });
  const file = imgFile(key);
  if (PHOTOS[key]) {
    const P = PHOTOS[key];
    const sizes = sz || (tag === 'span' ? '240px' : eager ? '100vw' : '(max-width: 900px) 100vw, 60vw');
    return `<${tag} class="ph has-img" style="--a:${P.tints[0]};--b:${P.tints[1]};--r:${ratio}${P.lqip ? `;background-image:url(${P.lqip})` : ''}">${picture(key, alt || label, { eager, sizes })}</${tag}>`;
  }
  const style = `--a:${tints[0]};--b:${tints[1]};--r:${ratio}`;
  if (file) {
    return `<${tag} class="ph has-img" style="${style}"><img src="{{R}}img/${file}" alt="${esc(alt || label)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></${tag}>`;
  }
  return `<${tag} class="ph" style="${style}" role="img" aria-label="${esc(alt || label)}"><span class="ph-cap">${esc(label)}</span></${tag}>`;
}
// A framed picture: oversized inner layer for parallax, viewfinder corners on hover.
function media(key, label, tints, ratio, { cls = '', r = 'clipUp', parallax = '.08', cursor = '', eager = false } = {}) {
  return `<figure class="media ${cls}" data-r="${r}"${cursor ? ` data-cursor="${cursor}"` : ''}>
    <div class="media-in" data-parallax="${parallax}">${ph(key, label, tints, ratio, { eager })}</div>
    <i class="vf" aria-hidden="true"></i>
  </figure>`;
}
const k = (s) => `<strong class="k">${s}</strong>`;
const btn = (href, label, { cls = '', ic = I.arrow, attrs = '' } = {}) =>
  `<a class="btn ${cls}" href="${href}" data-magnetic ${attrs}><span class="btn-fill" aria-hidden="true"></span><span class="btn-label" data-roll>${label}</span><span class="btn-ico">${ic}</span></a>`;
const filmHref = (f) => `{{R}}work/${f.slug}.html`;

const slugify = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const memberOf = (name) => team.find((t) => t.name === name);
const andList = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

// Marquee: words mixed with small photo pills. Each word reserves its bold width so hovering never shifts the row.
// items: strings, or { img: [key, label, tints] } for a photo pill
function marquee(items, { label, cls = '', speed = 1, dir = 1 } = {}) {
  const one = items.map((it) => (typeof it === 'string'
    ? `<span class="mq-w" data-t="${esc(it)}">${it}</span>`
    : `<span class="mq-pill">${ph(it.img[0], it.img[1], it.img[2], '2/1', { tag: 'span' })}</span>`)).join('');
  return `
<section class="mq ${cls}" data-theme="light" aria-label="${esc(label)}">
  <div class="mq-track" data-marquee data-speed="${speed}" data-dir="${dir}"><div class="mq-set">${one}</div><div class="mq-set" aria-hidden="true">${one}</div></div>
</section>`;
}

// Horizontal bar chart, values animate in when scrolled to.
function barChart(rows, { title, hi = '' } = {}) {
  const max = Math.max(...rows.map((r) => r.v));
  return `<figure class="chart bars" data-bars>
      <figcaption class="chart-t">${title}</figcaption>
      <ul class="bars-list">${rows.map((r) => `
        <li class="bar${r.slug === hi ? ' is-hi' : ''}" style="--v:${(r.v / max).toFixed(3)}"><span class="bar-l">${r.l}</span><span class="bar-track"><i class="bar-fill"></i></span><span class="bar-n" data-count>${r.v}</span></li>`).join('')}
      </ul>
    </figure>`;
}

// Line graph of studio headcount, drawn as an inline SVG.
function lineChart() {
  const W = 640, H = 300, L = 44, R = 20, T = 24, B = 40;
  const x0 = headcount[0][0], x1 = headcount[headcount.length - 1][0];
  const X = (y) => L + ((y - x0) / (x1 - x0)) * (W - L - R);
  const Y = (v) => T + (1 - v / 10) * (H - T - B);
  const pts = headcount.map(([y, v]) => [X(y), Y(v)]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${d} L${pts[pts.length - 1][0].toFixed(1)} ${Y(0)} L${pts[0][0].toFixed(1)} ${Y(0)} Z`;
  const grid = [0, 2, 4, 6, 8, 10].map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 12}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const years = [2009, 2013, 2017, 2021, 2026].map((y) => `<text x="${X(y)}" y="${H - 12}" text-anchor="middle">${y}</text>`).join('');
  const dots = pts.map((p, i) => `<circle class="lc-dot" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" style="--i:${i}"><title>${headcount[i][0]}: ${headcount[i][1]} people</title></circle>`).join('');
  return `<figure class="chart line" data-line>
      <figcaption class="chart-t">People on the payroll, 2009 to 2026</figcaption>
      <svg class="lc" viewBox="0 0 ${W} ${H}" role="img" aria-label="Headcount grew from 2 people in 2009 to 9 in 2024 and 2026">
        <g class="lc-grid">${grid}</g><g class="lc-x">${years}</g>
        <path class="lc-area" d="${area}"/>
        <path class="lc-path" d="${d}" pathLength="1"/>
        <g>${dots}</g>
      </svg>
    </figure>`;
}
const selRows = films.map((f) => ({ l: f.title, v: selections[f.slug], slug: f.slug }));
const selTotal = selRows.reduce((a, r) => a + r.v, 0);

// ---------- hero art (simple geometric stand-ins until a real cut-out photo is added) ----------
const cameraSVG = `
<svg class="cam-svg" viewBox="0 0 820 540" aria-hidden="true">
  <defs>
    <linearGradient id="gBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b535d"/><stop offset=".18" stop-color="#2b3038"/><stop offset="1" stop-color="#0d1014"/></linearGradient>
    <linearGradient id="gSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a1e24"/><stop offset=".5" stop-color="#2f353e"/><stop offset="1" stop-color="#14171c"/></linearGradient>
    <linearGradient id="gLens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b636d"/><stop offset=".25" stop-color="#20242a"/><stop offset=".7" stop-color="#0c0e11"/><stop offset="1" stop-color="#2a2f36"/></linearGradient>
    <linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ec3e6"/><stop offset=".35" stop-color="#2c4f73"/><stop offset="1" stop-color="#05080c"/></linearGradient>
    <pattern id="gear" width="7" height="10" patternUnits="userSpaceOnUse"><rect width="3.2" height="10" fill="#07090b"/></pattern>
    <pattern id="vent" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="2.4" fill="#07090b"/></pattern>
  </defs>
  <!-- rods and base plate -->
  <rect x="120" y="410" width="610" height="11" rx="5" fill="#1b1f25"/><rect x="120" y="428" width="610" height="11" rx="5" fill="#15181d"/>
  <rect x="330" y="384" width="320" height="34" rx="6" fill="#111418"/>
  <!-- follow focus -->
  <rect x="236" y="318" width="44" height="96" rx="6" fill="#16191e"/><circle cx="258" cy="338" r="17" fill="#2a2f36"/><circle cx="258" cy="338" r="7" fill="#0b0d10"/>
  <!-- top handle -->
  <path d="M372 122 V82 Q372 56 398 56 H586 Q612 56 612 82 V122 H590 V86 Q590 78 582 78 H402 Q394 78 394 86 V122 Z" fill="#1c2026"/>
  <!-- body -->
  <rect x="330" y="118" width="320" height="270" rx="16" fill="url(#gBody)"/>
  <rect x="350" y="150" width="120" height="76" rx="6" fill="#0a0c0f"/><rect x="356" y="156" width="108" height="64" rx="3" fill="#1d3a57" opacity=".85"/>
  <rect x="356" y="156" width="108" height="20" fill="#8db8e2" opacity=".18"/>
  <rect x="492" y="150" width="136" height="110" rx="6" fill="url(#vent)" opacity=".7"/>
  <circle cx="372" cy="262" r="9" fill="#0b0d10"/><circle cx="400" cy="262" r="9" fill="#0b0d10"/><circle cx="428" cy="262" r="9" fill="#0b0d10"/>
  <rect x="350" y="296" width="278" height="64" rx="6" fill="#15181d"/><rect x="362" y="308" width="64" height="40" rx="4" fill="#0b0d10"/>
  <circle class="cam-tally" cx="620" cy="138" r="6" fill="#e8442e"/>
  <!-- battery -->
  <rect x="650" y="150" width="52" height="220" rx="8" fill="url(#gSide)"/>
  <!-- viewfinder -->
  <rect x="596" y="86" width="132" height="46" rx="10" fill="#1a1e24"/><rect x="720" y="76" width="44" height="66" rx="18" fill="#0d1014"/>
  <!-- lens -->
  <rect x="160" y="178" width="176" height="150" rx="10" fill="url(#gLens)"/>
  <rect x="186" y="172" width="34" height="162" rx="5" fill="url(#gear)"/><rect x="186" y="172" width="34" height="162" rx="5" fill="#2a2f36" opacity=".45"/>
  <rect x="262" y="174" width="30" height="158" rx="5" fill="url(#gear)"/><rect x="262" y="174" width="30" height="158" rx="5" fill="#2a2f36" opacity=".45"/>
  <!-- matte box -->
  <path d="M30 70 L170 148 V358 L30 436 Z" fill="#14171c"/>
  <path d="M30 70 L170 148 V358 L30 436 Z" fill="none" stroke="#3a414a" stroke-width="3"/>
  <path d="M18 54 L176 132 L170 148 L30 70 Z" fill="#23282f"/>
  <ellipse cx="112" cy="253" rx="40" ry="92" fill="url(#gGlass)"/>
  <ellipse cx="104" cy="214" rx="10" ry="26" fill="#e5eef6" opacity=".55"/>
</svg>`;

// Seeded skyline: harbour blocks, cranes, a silo and a cable-stayed bridge pylon.
function skylineSVG() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let x = 0, shapes = '';
  const W = 1600, H = 300;
  while (x < W) {
    const w = 18 + rnd() * 70, h = 30 + rnd() * (x > 560 && x < 760 ? 40 : 150);
    shapes += `<rect x="${x.toFixed(0)}" y="${(H - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}"/>`;
    x += w + rnd() * 6;
  }
  // silo
  shapes += `<rect x="980" y="120" width="210" height="180"/><rect x="1010" y="96" width="150" height="30"/>`;
  // bridge pylon and cables
  shapes += `<path d="M520 300 L566 40 L578 40 L556 300 Z"/>`;
  let cables = '';
  for (let i = 0; i < 9; i++) cables += `<line x1="570" y1="${48 + i * 7}" x2="${300 + i * 26}" y2="262" />`;
  // cranes
  const crane = (cx, s) => `<g transform="translate(${cx} 300) scale(${s})"><rect x="-4" y="-210" width="8" height="210"/><rect x="-120" y="-214" width="190" height="7"/><line x1="0" y1="-250" x2="-118" y2="-212"/><line x1="0" y1="-250" x2="66" y2="-212"/><rect x="-3" y="-252" width="6" height="40"/></g>`;
  shapes += crane(1330, 1) + crane(1460, .8) + crane(250, .7);
  return `<svg class="city-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="currentColor">${shapes}</g><g stroke="currentColor" stroke-width="1.4" opacity=".7">${cables}</g></svg>`;
}

// ---------- shell ----------
function nav(current) {
  const link = (href, label, key) => `<a class="nav-link${current === key ? ' is-current' : ''}" href="${href}"${current === key ? ' aria-current="page"' : ''}><span data-roll>${label}</span></a>`;
  return `
<a class="skip" href="#main">Skip to content</a>
<header class="nav" data-nav>
  <a class="nav-logo" href="{{R}}index.html" aria-label="Havenlicht, home">
    <span class="logo-mark" aria-hidden="true"></span><span class="logo-word">Havenlicht</span>
  </a>
  <nav class="nav-links" aria-label="Main">
    ${link('{{R}}work.html', 'Work', 'work')}
    ${link('{{R}}studio.html', 'Studio', 'studio')}
    ${link('{{R}}contact.html', 'Contact', 'contact')}
  </nav>
  ${btn('{{R}}contact.html#enquiry', 'Start an enquiry', { cls: 'btn-sm nav-cta' })}
  <button class="nav-burger" type="button" aria-expanded="false" aria-controls="menu"><span></span><span></span><span class="sr-only">Menu</span></button>
</header>
<div class="menu" id="menu" hidden>
  <nav aria-label="Mobile">
    <a href="{{R}}index.html">Home</a><a href="{{R}}work.html">Work</a><a href="{{R}}studio.html">Studio</a><a href="{{R}}contact.html">Contact</a>
  </nav>
  <p class="menu-foot mono">${studio.address.join('<br>')}</p>
</div>`;
}

function footer(withPhoto = false) {
  const letters = [...'Havenlicht'].map((c) => `<span class="wm-ch">${c}</span>`).join('');
  return `
<footer class="foot" data-theme="dark" data-foot>
  <div class="foot-stage wrap">
    ${withPhoto ? `<div class="foot-img" data-foot-img>
      <div class="foot-pan">${ph('footer-maas', 'The Maas at dusk from the silo roof', ['#5f8fbf', '#121519'], '21/9')}</div>
      <i class="foot-leak" aria-hidden="true"></i>
      <span class="foot-rec" aria-hidden="true"><i></i>Roof camera, live from the Maashaven</span>
    </div>` : ''}
    <p class="foot-big"><span class="sr-only">Bring us a story worth filming.</span>
      <span class="fb fb-1" aria-hidden="true" data-fb>Bring us</span>
      <span class="fb fb-2" aria-hidden="true" data-fb>a story</span>
      <span class="fb fb-3" aria-hidden="true" data-fb>worth filming.</span>
    </p>
    <div class="foot-cta">
      <p class="foot-note">We read every enquiry and answer <strong class="b">within two weeks.</strong></p>
      ${btn('{{R}}contact.html#enquiry', 'Start an enquiry', { cls: 'btn-sky' })}
    </div>
  </div>
  <div class="foot-grid">
    <nav class="foot-col" aria-label="Footer">
      <h2 class="foot-h">Site</h2>
      <p><a class="flink" href="{{R}}index.html">Home</a><br><a class="flink" href="{{R}}work.html">Work</a><br><a class="flink" href="{{R}}studio.html">Studio</a><br><a class="flink" href="{{R}}contact.html">Contact</a></p>
    </nav>
    <div class="foot-col">
      <h2 class="foot-h">Films</h2>
      <p>${films.slice(-4).reverse().map((f) => `<a class="flink" href="${filmHref(f)}">${f.title}</a>`).join('<br>')}</p>
    </div>
    <div class="foot-col">
      <h2 class="foot-h">Visit</h2>
      <p>${studio.address.join('<br>')}<br><a class="flink" href="mailto:${studio.email}">${studio.email}</a><br><a class="flink" href="tel:${studio.phoneHref}">${studio.phone}</a></p>
    </div>
    <div class="foot-col">
      <h2 class="foot-h">Follow</h2>
      <p>${studio.social.map((s) => `<a class="flink" href="${s.href}" rel="noopener">${s.label}</a>`).join('<br>')}</p>
    </div>
  </div>
  <div class="foot-base">
    <span>&copy; 2026 ${studio.legal}, ${studio.kvk}</span>
    <span>Since ${studio.founded}, from the Maashaven</span>
    <a class="flink" href="#top" data-top>Back to top</a>
  </div>
  <div class="wordmark" aria-hidden="true" data-wordmark><span class="wm-in">${letters}</span></div>
</footer>`;
}


// Real texture photos replace the drawn ones as soon as they are saved in public/img (see docs/image-prompts.md).
// They apply under html.tex, which images.js sets once the first screen's photos are in, so the textures
// (about 300 KB) never share the bandwidth with them. The drawn textures in v3.css show until then.
const TEX = { 'tex-paper': ['--tx-paper', '900px 900px'], 'tex-cloth': ['--tx-cloth', '1280px 1280px'], 'tex-reed': ['--tx-reed', '900px auto'], 'tex-night': ['--tx-night', '900px 900px'] };
function texStyle(R) {
  const css = Object.entries(TEX).map(([key, [v, size]]) => {
    const P = PHOTOS[key];
    // The variable is used inside the built stylesheet in /assets, so the path is relative to that folder.
    if (P) { const f = `../img/photos/${key}-${P.w}`; return `${v}:image-set(url(${f}.avif) type("image/avif"), url(${f}.webp) type("image/webp"));${v}-size:${size};`; }
    const f = imgFile(key); return f ? `${v}:url(${R}img/${f});${v}-size:${size};` : '';
  }).join('');
  return css ? `<style>html.tex:root{${css}}</style>` : '';
}

function page({ file, title, desc, current = '', body, bodyClass = '', style = '' }) {
  body = md(body);
  const depth = file.split('/').length - 1;
  const R = depth ? '../'.repeat(depth) : '';
  const full = title ? `${title} | Havenlicht` : 'Havenlicht, film studio in Rotterdam';
  const html = `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0f1216">
<meta name="color-scheme" content="light dark">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE_URL || R}img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
${SITE_URL && file !== '404.html' ? `<link rel="canonical" href="${SITE_URL}${file === 'index.html' ? '' : file}">\n<meta property="og:url" content="${SITE_URL}${file === 'index.html' ? '' : file}">` : ''}
${file === '404.html' ? '<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="${R}favicon.svg" type="image/svg+xml">
<script>(function(d){d.classList.replace('no-js','js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion');try{if(sessionStorage.getItem('hl-cut'))d.classList.add('is-cut')}catch(e){}if(!d.classList.contains('is-cut'))d.classList.add('is-welcome')})(document.documentElement)</script>
<script type="module" src="/src/main.js"></script>
${texStyle(R)}
${preloads.map((p) => `<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset(p.key, 'avif').replaceAll('{{R}}', R)}" imagesizes="${p.sizes}" fetchpriority="high">`).join('\n')}
</head>
<body class="${bodyClass}"${style ? ` style="${style}"` : ''} id="top">
<div class="welcome" aria-hidden="true" data-welcome>
  <div class="wl-sky"></div>
  <div class="wl-top"><span class="wl-rec"><i></i>REC <b data-wl-tc>00:00:00:00</b></span><span class="wl-place">Maassilo, Rotterdam</span></div>
  <div class="wl-leader"><span class="wl-sweep"></span><span class="wl-ring"></span><span class="wl-n" data-wl-n>4</span><span class="vf wl-vf"></span></div>
  <p class="wl-line">Fifteen years of films <span class="soft">from the Maashaven</span></p>
  <div class="wl-word"><span class="wl-in">${'Havenlicht'.split('').map((c) => `<span class="wl-ch">${c}</span>`).join('')}</span></div>
  <div class="wl-bar"><i></i></div>
</div>
<div class="curtain" aria-hidden="true"><div class="curtain-in"><span class="curtain-rec mono"><i></i>REC</span><span class="curtain-title"></span><span class="curtain-tc mono">00:00:00:00</span></div></div>
<div class="sbar" aria-hidden="true"><i class="sbar-thumb"></i></div>
<div class="follow" aria-hidden="true"><span class="follow-label"></span></div>
${nav(current)}
<main id="main" tabindex="-1">
${body}
</main>
${footer(file === 'index.html')}
<div class="sr-only" aria-live="polite" data-announce></div>
</body>
</html>`;
  const out = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html.replaceAll('{{R}}', R));
  return file;
}

// ---------- shared blocks ----------
const soft = (s) => `<span class="soft">${s}</span>`;

// Rounded sky banner (used to close Work, Studio and Contact)
const ctaBand = (head, text) => `
<section class="banner-sec" data-theme="light">
  <div class="banner banner-plain wrap" data-r="growIn">
    <h2 class="banner-h head head-l" data-react data-split>${head}</h2>
    <div class="banner-side">
      <p>${text}</p>
      ${btn('{{R}}contact.html#enquiry', 'Start an enquiry', { cls: 'btn-light' })}
    </div>
  </div>
</section>`;

// ---------- HOME ----------
function home() {
  // Each card has its own size, frame shape and height on the strip, so the row reads like a contact sheet pinned up by hand.
  // h: image height (vh), ar: aspect ratio, top: drop from the strip's top (vh), shape: sq | rd (rounded) | arch, z: drift speed while scrolling
  const layout = [
    { h: 44, ar: '4/5', top: 6, shape: 'sq', z: -0.6 },
    { h: 30, ar: '16/10', top: 30, shape: 'rd', z: 0.8 },
    { h: 52, ar: '2/3', top: 0, shape: 'sq', z: -0.3 },
    { h: 28, ar: '1/1', top: 14, shape: 'arch', z: 1 },
    { h: 36, ar: '3/2', top: 27, shape: 'sq', z: -0.8 },
    { h: 47, ar: '3/4', top: 3, shape: 'rd', z: 0.4 },
    { h: 31, ar: '4/5', top: 31, shape: 'arch', z: -1 },
    { h: 50, ar: '5/4', top: 4, shape: 'sq', z: 0.5 },
  ];
  const reelCards = films.map((f, i) => {
    const L = layout[i];
    const [ra, rb] = L.ar.split('/').map(Number);
    const mw = Math.round(Math.min(80, Math.max(54, L.h * (ra / rb) * 1.6)));
    return `
      <li class="reel-card sh-${L.shape}" style="--h:${L.h};--ar:${L.ar};--top:${L.top};--mw:${mw}" data-year="${f.year}" data-z="${L.z}">
        <a href="${filmHref(f)}" class="reel-link" data-cursor="Open">
          <span class="reel-img" data-card3d>${ph(`${f.slug}-cover`, `${f.title}: key still`, f.tints, L.ar)}<i class="vf" aria-hidden="true"></i><i class="glare" aria-hidden="true"></i><i class="sheen" aria-hidden="true"></i></span>
          <span class="reel-meta"><span class="reel-title">${f.title}</span><span class="reel-rt">${f.runtime}</span></span>
          <span class="reel-sub">${f.year}, ${f.kind.toLowerCase()}</span>
        </a>
      </li>`;
  }).join('');

  const allDisc = [...disciplines, { title: 'Shorts', text: 'Short films and experiments made between bigger projects, often with the whole studio on one idea.', films: 'Wolkenveld', tints: ['#8db8e2', '#2c4f73'] }];
  const fitRows = allDisc.map((d, i) => `
        <li><a class="fit-row${i === 0 ? ' is-on' : ''}" href="work.html#${d.title.toLowerCase()}" data-fit="${i}"><span class="fit-t">${d.title}</span><span class="fit-films">${d.films}</span><span class="fit-ico">${I.arrow}</span></a></li>`).join('');
  const discLead = { Features: 'Maren Okkerse', Documentary: 'Sem Veldhuis', Series: 'Yara Doesburg', Commissions: 'Noor El Idrissi', Shorts: 'Ricardo Martis' };
  const fitImgs = allDisc.map((d, i) => { const m = memberOf(discLead[d.title]); return `<div class="fit-img${i === 0 ? ' is-on' : ''}" data-fit-img>${ph(`team-${slugify(m.name)}`, `${d.title}: ${m.name} at work`, m.tints, '16/10')}</div>`; }).join('');
  const fitTexts = allDisc.map((d, i) => `<p class="fit-text${i === 0 ? ' is-on' : ''}" data-fit-text>${d.text}</p>`).join('');


  const q = quotes.map((x, i) => `
      <figure class="vq" data-quote style="--i:${i}">
        <blockquote><p>${x.text}</p></blockquote>
        <figcaption><span><span class="vq-by">${x.by}</span><span class="vq-role">${x.role}</span></span></figcaption>
      </figure>`).join('');

  const nacht = films.find((f) => f.slug === 'de-nachtpont');

  const mqA = marquee(['Harbours', 'Night shifts', 'Rivers', 'Polders', 'Ferries', 'Rooftops'], { label: 'What our films are about', cls: 'mq-big' });
  const mqB = marquee(festivals,
    { label: 'Festivals our films have screened at', cls: 'mq-fest', dir: -1 });

  const silo = [
    ...facilities.map((f) => ({ ...f, key: `hire-${slugify(f.title)}` })),
    { title: 'The roof camera', text: 'An Alexa Mini on a weatherproof head on the silo roof, recording the Maashaven every day since 2020. **Wolkenveld** was cut from it.', price: 'Not for hire', tints: ['#8db8e2', '#2c4f73'], key: 'silo-roof' },
  ];
  // The hero title is drawn twice: solid behind the camera, and as an outline on top of it, so covered letters still read.
  const heroLines = '<span class="ht-l">Cinema from</span><span class="ht-l">the harbour</span><span class="ht-l soft">of Rotterdam</span>';
  const siloPanels = silo.map((f, i) => `
      <li class="silo-p${i === 0 ? ' is-open' : ''}" data-silo-p tabindex="0">
        <div class="silo-img">${ph(f.key, f.title, f.tints, '3/4')}</div>
        <div class="silo-shade" aria-hidden="true"></div>
        <div class="silo-copy">
          <h3 class="silo-t">${f.title}</h3>
          <div class="silo-more"><div><p>${md(f.text)}</p><p class="silo-price">${f.price}</p></div></div>
        </div>
      </li>`).join('');

  const crew = team.map((p, i) => `
      <li class="crew-card" style="--o:${[0, 8, 3, 11, 1, 9, 4, 12][i]}">
        <a class="crew-link" href="studio.html" data-cursor="Meet">
          <span class="crew-n">${p.name}</span>
          <span class="crew-r">${p.role}</span>
        </a>
      </li>`).join('');

  const circRows = circuit.map((c, i) => `
      <li><a class="circ-row" href="${filmHref(films.find((f) => f.slug === c.slug))}" data-circ="${i}">
        <span class="circ-y">${c.year}</span><span class="circ-f wt" data-t="${esc(c.fest)}">${c.fest}</span><span class="circ-film">${c.film}</span><span class="circ-r">${c.result}</span><span class="circ-ico">${I.arrow}</span>
      </a></li>`).join('');

  const jn = journal.map((j, i) => `
      <li class="jn-i" style="--o:${[0, 6, 2][i]}">
        <article class="jn-card">
          <p class="jn-d">${j.date}</p>
          <h3 class="jn-t">${j.title}</h3>
          <p class="jn-x">${j.text}</p>
        </article>
      </li>`).join('');

  const body = `
<section class="hero" data-theme="dark" data-hero>
  <div class="hero-layer hero-sky" data-depth="2">${PHOTOS['hero-sky'] || imgFile('hero-sky') ? ph('hero-sky', 'Sky over the Maashaven', ['#5f8fbf', '#1f3f66'], '16/9', { eager: true }) : '<div class="sky-fill"></div>'}</div>
  <div class="hero-layer hero-clouds far" data-depth="6" aria-hidden="true"><div class="ct"><img src="{{R}}img/clouds-far.webp" alt="" width="2048" height="640" decoding="async"><img src="{{R}}img/clouds-far.webp" alt="" width="2048" height="640" decoding="async"></div></div>
  <div class="hero-lines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="hero-wm hero-layer" data-depth="9" aria-hidden="true">Havenlicht</div>
  <h1 class="hero-title hero-layer" data-depth="14">
    <span class="sr-only">Havenlicht: cinema from the harbour of Rotterdam</span>
    <span class="ht" aria-hidden="true" data-react="hero">${heroLines}</span>
  </h1>
  <div class="hero-layer hero-clouds near" data-depth="20" aria-hidden="true"><div class="ct"><img src="{{R}}img/clouds-near.webp" alt="" width="2048" height="640" decoding="async"><img src="{{R}}img/clouds-near.webp" alt="" width="2048" height="640" decoding="async"></div></div>
  <div class="hero-layer hero-camera" data-depth="40" data-cam>
    ${PHOTOS['hero-camera'] ? picture('hero-camera', '', { eager: true, sizes: '(max-width: 900px) 100vw, 58vw' }) : imgFile('hero-camera') ? `<img src="{{R}}img/${imgFile('hero-camera')}" alt="" fetchpriority="high">` : cameraSVG}
  </div>
  <div class="hero-title hero-title-line hero-layer" data-depth="14" aria-hidden="true"><span class="ht" data-react-mirror="hero">${heroLines}</span></div>
  <a class="hero-polaroid hero-layer" data-depth="30" href="${filmHref(nacht)}" data-hero-in>
    ${ph('de-nachtpont-wide', 'De Nachtpont: the ferry', nacht.tints, '4/5')}
    <span class="pol-cap">De Nachtpont, in cinemas</span>
  </a>
  <p class="hero-rec" data-hero-in aria-hidden="true"><i></i>REC <b data-tc>00:00:00:00</b> <b data-fstop>T2.8</b> <span class="hud-focus"><b data-focus>3.2</b>m</span></p>
  <div class="hero-side" data-hero-in>
    <p class="hero-sub">An independent ${k('film studio')} in a grain silo on the Maashaven. ${k('Features, documentaries')} and series, shot on location since 2009.</p>
    <div class="hero-ctas">
      ${btn('work.html', 'See the films', { cls: 'btn-light' })}
      <button class="btn btn-ghost" type="button" data-magnetic data-reel-open><span class="btn-fill" aria-hidden="true"></span><span class="btn-label" data-roll>Showreel</span><span class="btn-ico">${I.play}</span></button>
    </div>
  </div>
  <i class="hud-cross" aria-hidden="true"></i>
</section>

<section class="story" data-theme="light">
  <div class="wrap story-grid">
    <p class="story-text" data-scrub>
      At ${k('Havenlicht')}, we make films about the places people pass without looking: a
      <span class="pill" aria-hidden="true">${ph('statement-3', 'Harbour', ['#a9c9e6', '#5f8fbf'], '2/1', { tag: 'span' })}</span> harbour at night, a
      <span class="pill" aria-hidden="true">${ph('showreel', 'River', ['#d0a46a', '#3e3324'], '2/1', { tag: 'span' })}</span> river running dry, a
      <span class="pill" aria-hidden="true">${ph('hero-sky', 'Sky', ['#8db8e2', '#2c4f73'], '2/1', { tag: 'span' })}</span> sky over our own roof.
    </p>
    <div class="story-photo sp-big" data-parallax="-.12">${media('statement-1', 'The deck of the Hendrika, 2009', ['#8db8e2', '#2c4f73'], '4/5', { r: 'dropTilt', parallax: '.05' })}</div>
    <div class="story-photo sp-back" data-parallax="-.05" aria-hidden="true">${ph('statement-3', 'Harbour cranes at dawn', ['#a9c9e6', '#5f8fbf'], '4/5')}</div>
    <div class="story-photo sp-small" data-parallax=".2">${media('statement-2', 'The silo from the water', ['#5f8fbf', '#1f3f66'], '1/1', { r: 'clipUp', parallax: '.05' })}</div>
    <div class="story-left" data-r="rise">
      <a class="round round-sky" href="studio.html" aria-label="About the studio">${I.right}</a>
      <p>Nine people on the sixth floor of a grain silo, making one feature at a time.</p>
    </div>
    <p class="story-right" data-lines>Every film is shot where its story happens, and finished in the same building we start it in.</p>
  </div>
</section>
${mqA}

<section class="fit" data-theme="light" data-fit-sec>
  <div class="wrap fit-grid">
    <div class="fit-left">
      <h2 class="head head-l" data-react data-split>Five kinds ${soft('of film')}</h2>
      ${btn('work.html', 'All films', { cls: 'btn-sky btn-sm' })}
      <div class="fit-media" data-r="clipUp">${fitImgs}</div>
      <div class="fit-texts">${fitTexts}</div>
    </div>
    <ul class="fit-list">${fitRows}
    </ul>
  </div>
</section>

<section class="reel" data-theme="light" data-reel>
  <div class="reel-head wrap">
    <h2 class="head head-l" data-react data-split>Eight films, ${soft('fifteen years')}</h2>
    <div class="reel-count" aria-hidden="true"><span class="odo" data-odo>2011</span></div>
  </div>
  <div class="reel-viewport">
    <ul class="reel-track" data-reel-track>${reelCards}
    </ul>
  </div>
  <div class="reel-progress" aria-hidden="true"><i data-reel-bar></i></div>
</section>


<div class="dz" data-dark-zone>
<section class="nums" data-theme="dark">
  <div class="wrap nums-grid">
    <div class="nums-head">
      <h2 class="head head-l" data-react data-split>Fifteen years ${soft('in numbers.')}</h2>
      <p class="nums-lead" data-lines>Eight films have earned **${selTotal} festival selections** between them. __Wolkenveld__, a seven-minute short shot from our roof, travelled furthest.</p>
    </div>
    <ul class="nums-stats">
      <li data-r="rise"><span class="nums-n" data-count>${selTotal}</span><span class="nums-l">Festival selections</span></li>
      <li data-r="rise"><span class="nums-n" data-count>31</span><span class="nums-l">Countries in distribution</span></li>
      <li data-r="rise"><span class="nums-n" data-count>640</span><span class="nums-l">Square metres of stage</span></li>
    </ul>
    ${barChart(selRows, { title: 'Festival selections per film' })}
    ${lineChart()}
  </div>
</section>

<section class="silo" data-theme="dark" data-silo>
  <div class="wrap silo-head">
    <h2 class="head head-l" data-react data-split>Inside ${soft('the silo.')}</h2>
    <p data-lines>Six floors of grain storage turned into a stage, a grading room and a camera store. __Other productions can hire all of it.__</p>
  </div>
  <ul class="wrap silo-row">${siloPanels}
  </ul>
</section>
</div>

<section class="ghost-host voices tx-cloth" data-theme="light" data-quotes>
  <span class="ghost" data-ghost aria-hidden="true">Voices</span>
  <div class="wrap voices-grid">
    <h2 class="head head-l voices-h" data-react data-split>Real critics. ${soft('Real audiences.')}</h2>
    <div class="voices-q" aria-live="polite">${q}</div>
    <div class="voices-nav">
      <button class="round" type="button" data-quote-prev aria-label="Previous quotes">${I.left}</button>
      <button class="round round-sky" type="button" data-quote-next aria-label="Next quotes">${I.right}</button>
    </div>
  </div>
</section>


<section class="ghost-host crew tx-reed" data-theme="light">
  <span class="ghost" data-ghost aria-hidden="true">Crew</span>
  <div class="wrap crew-head">
    <h2 class="head head-l" data-react data-split>The people ${soft('behind the lens.')}</h2>
    <p data-lines>Eight of us make the films, **one more keeps the building running**. Everyone has a desk on the sixth floor.</p>
  </div>
  <ul class="wrap crew-grid">${crew}
  </ul>
</section>
${mqB}
<section class="ghost-host circ tx-dots" data-theme="light" data-circuit>
  <span class="ghost" data-ghost aria-hidden="true">Festivals</span>
  <div class="wrap">
    <h2 class="head head-l" data-react data-split>On the ${soft('festival circuit.')}</h2>
    <ul class="circ-list">${circRows}
    </ul>
  </div>
</section>

<section class="ghost-host jn tx-ruled" data-theme="light">
  <span class="ghost" data-ghost aria-hidden="true">Notes</span>
  <div class="wrap">
    <div class="jn-head">
      <h2 class="head head-l" data-react data-split>Notes ${soft('from the silo.')}</h2>
      ${btn('studio.html', 'About the studio', { cls: 'btn-sky btn-sm' })}
    </div>
    <ul class="jn-grid">${jn}
    </ul>
  </div>
</section>

<section class="grow" data-theme="light" data-grow>
  <div class="grow-stage">
    <span class="grow-word gw-l">Nine strangers</span>
    <div class="grow-frame" data-grow-frame>
      <div class="grow-img">${ph('de-nachtpont-wide', 'De Nachtpont: the ferry under fireworks', nacht.tints, '16/9')}</div>
      <div class="grow-shade" aria-hidden="true"></div>
      <div class="grow-caption" data-grow-cap>
        <p class="grow-line">Nine strangers, one ferry, ${soft('one night on the Maas.')}</p>
        <div class="grow-side">
          <p>De Nachtpont, our newest feature, opened IFFR 2026 and is in Dutch and Belgian cinemas this winter.</p>
          ${btn(filmHref(nacht), 'Read the film\'s story', { cls: 'btn-light' })}
        </div>
      </div>
    </div>
    <span class="grow-word gw-r">one ferry</span>
  </div>
</section>

<div class="reel-modal" data-reel-modal hidden>
  <div class="rm-scrim" data-reel-close></div>
  <div class="rm-box" role="dialog" aria-modal="true" aria-label="Showreel">
    <button class="round rm-x" type="button" data-reel-close aria-label="Close showreel">${I.x}</button>
    <div class="rm-video">${ph('showreel', 'Showreel 2026, 2 min 10 sec', ['#2c4f73', '#0f1216'], '16/9')}</div>
  </div>
</div>`;
  return page({ file: 'index.html', title: '', desc: 'Havenlicht is an independent film studio in Rotterdam making features, documentaries, series and commissions since 2009.', body, bodyClass: 'p-home' });
}

// ---------- WORK ----------
function work() {
  const kinds = ['All', ...new Set(films.map((f) => f.kind))];
  const spans = ['w7', 'w5 down', 'w4', 'w8', 'w6 down', 'w6', 'w5', 'w7 down'];
  const ratios = ['16/10', '4/5', '4/5', '16/9', '4/3', '4/3', '1/1', '16/10'];
  const cards = films.map((f, i) => `
    <li class="wk-card ${spans[i]}" data-kind="${f.kind}" data-flip-id="${f.slug}">
      <a href="${filmHref(f)}" class="wk-link" data-cursor="Open" data-preview-src>
        ${media(`${f.slug}-still-1`, `${f.title}: opening scene`, f.tints, ratios[i], { r: i % 2 ? 'clipL' : 'clipUp' })}
        <span class="wk-meta"><span class="wk-title">${f.title}</span><span class="mono">${f.year} / ${f.kind} / ${f.runtime}</span></span>
        <span class="wk-row" aria-hidden="true"><span class="mono">${f.year}</span><span class="wk-row-t">${f.title}</span><span class="wk-row-en">${f.en}</span><span class="mono">${f.kind}</span></span>
      </a>
    </li>`).join('');
  const body = `
<section class="pagehead" data-theme="light">
  <div class="wrap">
    <h1 class="head head-xxl" data-react data-split>The eight ${soft('films')}</h1>
    <p class="lead pagehead-lead" data-lines>Fifteen years, eight films we would show anyone. Each page tells how it started, how it was shot, and what happened after.</p>
    <div class="wk-tools" data-r="rise">
      <div class="chips" role="group" aria-label="Filter by kind">
        ${kinds.map((x, i) => `<button class="chip${i === 0 ? ' is-on' : ''}" type="button" aria-pressed="${i === 0}" data-filter="${x}">${x}<span class="chip-n mono">${x === 'All' ? films.length : films.filter((f) => f.kind === x).length}</span></button>`).join('')}
      </div>
      <div class="view-toggle" role="group" aria-label="Layout">
        <button class="chip chip-ico is-on" type="button" aria-pressed="true" data-view="grid">${I.grid}<span>Grid</span></button>
        <button class="chip chip-ico" type="button" aria-pressed="false" data-view="list">${I.list}<span>List</span></button>
      </div>
    </div>
  </div>
</section>
${marquee([...films.slice(0, 4).map((f) => f.title), { img: ['statement-1', 'The deck of the Hendrika, 2009', ['#8db8e2', '#2c4f73']] }, ...films.slice(4).map((f) => f.title)], { label: 'All eight films', cls: 'mq-big' })}
<section class="wk" data-theme="light">
  <ul class="wk-grid wrap" data-work>${cards}
  </ul>
  <p class="wk-empty wrap mono" hidden data-work-empty>No films of this kind yet. Choose another filter.</p>
  <div class="hl-float" aria-hidden="true" data-wk-float></div>
</section>
${ctaBand(`Your film ${soft('could be next.')}`, 'Features, series and four commissions a year. Tell us what you are making.')}`;
  return page({ file: 'work.html', title: 'Work', desc: 'Eight films by Havenlicht, from Zoutwater (2011) to De Nachtpont (2025): features, documentaries, a series, a short and a commission.', current: 'work', body, bodyClass: 'p-work' });
}

// ---------- FILM PAGES ----------
function film(f, i) {
  const next = films[(i + 1) % films.length], next2 = films[(i + 2) % films.length];
  const hashOf = { Feature: 'features', Documentary: 'documentary', Series: 'series', Commission: 'commissions', Short: 'shorts' };
  const stills = [
    ['still-1', 'Opening scene', '16/10'], ['still-2', 'Close-up', '4/5'], ['still-3', 'The location', '4/3'],
  ];
  const slides = stills.map(([s, l, r], j) => `
        <li class="cr-slide" style="--ar:${r}"><button class="st-btn" type="button" data-lightbox="${j}" data-cursor="View" aria-label="Open ${l.toLowerCase()} full screen">${ph(`${f.slug}-${s}`, `${f.title}: ${l}`, j % 2 ? [f.tints[1], f.tints[0]] : f.tints, r)}<span class="vf" aria-hidden="true"></span></button><p class="cr-cap"><span>${String(j + 1).padStart(2, '0')}</span> ${l}</p></li>`).join('');
  const figures = [
    ...f.after.facts.map((x) => ({ n: x.n, l: x.label })),
    { n: f.runtime, l: 'Running time' },
    { n: String(f.year), l: 'Year of release' },
    { n: String(f.credits.length), l: 'Names in the credits' },
  ];
  const crewIn = [], others = [];
  f.credits.flatMap((c) => c.name.split(', ').map((name) => ({ role: c.role, name }))).forEach((c) => { const m = memberOf(c.name); if (m) { const e = crewIn.find((x) => x.m === m); if (e) e.roles.push(c.role); else crewIn.push({ m, roles: [c.role] }); } else others.push(c); });
  const cast = others.filter((c) => c.role === 'Cast').map((c) => c.name), client = others.find((c) => c.role === 'Client');
  const crewCards = crewIn.map(({ m, roles }, j) => `
      <li class="pp" style="--o:${[0, 7, 2, 9, 4][j % 5]}">
        <p class="pp-role">${roles.join(', ')}</p>
        <p class="pp-n">${m.name}</p>
        <p class="pp-bio">${m.bio}</p>
      </li>`).join('');
  const filmMq = marquee([
    ...f.style.specs.flatMap((x, j) => [x.v, ...(j === 1 ? [{ img: [`${f.slug}-bts-1`, `${f.title}: behind the scenes`, [f.tints[1], f.tints[0]]] }] : [])]),
  ], { label: `${f.title}: how it was made`, cls: 'mq-film' });
  const sec = (id, title, inner, cls = '') => `
<section class="sc ${cls}" id="${id}" data-theme="light" data-spy>
  <div class="wrap sc-grid">
    <h2 class="sc-h" data-split>${title}</h2>
    <div class="sc-body">${inner}</div>
  </div>
</section>`;
  const related = [next, next2].map((x) => `
      <li><a class="rel-card" href="${filmHref(x)}">
        <span class="rel-meta"><span class="rel-t">${x.title}</span><span class="rel-y">${x.year}</span></span>
        <span class="rel-go">View the film ${I.arrow}</span>
      </a></li>`).join('');

  const body = `
<section class="fh" data-theme="dark" data-film-hero>
  <div class="fh-media" data-fh-media>${ph(`${f.slug}-cover`, `${f.title}: key still`, f.tints, '16/9', { eager: true })}</div>
  <div class="fh-scrim" aria-hidden="true"></div>
  <div class="fh-copy wrap">
    <h1 class="fh-title" data-react="hero" data-split>${f.title}</h1>
    <div class="fh-row" data-hero-in>
      <p class="fh-en">${f.en} ${soft(`${f.kind}, ${f.year}`)}</p>
      <ul class="fh-tags">
        <li><a class="chip chip-light" href="{{R}}work.html#${hashOf[f.kind]}">${f.kind}</a></li>
        <li><a class="chip chip-light" href="{{R}}work.html">All eight films</a></li>
      </ul>
    </div>
  </div>
</section>

<div class="sheet">
<nav class="subnav" aria-label="On this page" data-subnav>
  <div class="wrap subnav-in">
    <span class="subnav-t">${f.title}</span>
    <ul>${['Story', 'People', 'Process', 'Results'].map((x) => `<li><a href="#${x.toLowerCase()}">${x}</a></li>`).join('')}</ul>
    <i class="subnav-bar" aria-hidden="true"><i data-subnav-fill></i></i>
  </div>
</nav>

<section class="intro" data-theme="light">
  <div class="wrap intro-grid">
    <dl class="intro-dl">
      <div data-r="rise"><dt>Director</dt><dd>${f.director}</dd></div>
      <div data-r="rise"><dt>Running time</dt><dd>${f.runtime}</dd></div>
      <div data-r="rise"><dt>Frame</dt><dd>${f.aspect}</dd></div>
      <div data-r="rise"><dt>Shot on</dt><dd>${f.format}</dd></div>
    </dl>
    <p class="intro-lead" data-lines>${f.logline}</p>
  </div>
</section>

<div class="chap" id="story">
<section class="ch ch-story" data-theme="light">
  <div class="wrap ch-grid">
    <div class="ch-title"><span class="ch-n" data-r="growIn">1</span><h2 class="ch-h" data-split>The story</h2></div>
    <div class="ch-cols">
      ${f.story.map((p, j) => (j === 0 ? `<p class="dropcap" data-r="rise">${p}</p>` : `<p data-lines>${p}</p>`)).join('')}
    </div>
    <figure class="ch-side" data-r="clipUp">
      <div class="ch-side-img"><div class="ch-side-in" data-parallax=".08">${ph(`${f.slug}-still-2`, `${f.title}: close-up`, f.tints, '3/4')}</div></div>
      <figcaption>${f.title}, ${f.year}. ${f.en}.</figcaption>
    </figure>
  </div>
</section>
<section class="gal" data-theme="light">
  <div class="wrap gal-grid">
    <div class="gal-a media" data-r="clipUp">${ph(`${f.slug}-bts-1`, `${f.title}: behind the scenes`, f.tints, '16/9')}</div>
    <div class="gal-b media" data-r="clipUp">${ph(`${f.slug}-still-3`, `${f.title}: the location`, [f.tints[1], f.tints[0]], '4/5')}</div>
    <p class="gal-q" data-lines>${f.logline}</p>
  </div>
</section>
</div>

<div class="chap" id="people">
<section class="ch ch-people tx-reed" data-theme="light">
  <div class="wrap">
    <div class="ch-top">
      <div class="ch-title"><span class="ch-n" data-r="growIn">2</span><h2 class="ch-h" data-split>The people</h2></div>
      <p class="ch-lead" data-lines>${crewIn.length} people from the silo worked on ${f.title}${cast.length ? `, with ${andList(cast)} in front of the camera` : ''}${client ? `, made for ${client.name}` : ''}.</p>
    </div>
    <ul class="pp-grid">${crewCards}
    </ul>
  </div>
</section>
</div>

<div class="chap" id="process">
<section class="ch ch-process" data-theme="light">
  <div class="wrap ch-grid">
    <div class="ch-title"><span class="ch-n" data-r="growIn">3</span><h2 class="ch-h" data-split>The process</h2></div>
    <div class="ch-cols">
      <p class="sc-lead" data-lines>${k(f.before.lead)}</p>
      <p data-lines>${f.before.text}</p>
    </div>
  </div>
  <div class="wrap">
    <ol class="mile" data-mile>
      ${f.before.milestones.map((m) => `<li class="mile-i" data-r="rise"><span class="mile-d">${m.date}</span><span class="mile-t">${m.text}</span></li>`).join('')}
    </ol>
  </div>
</section>

<section class="cr" data-theme="light" data-carousel>
  <div class="wrap cr-head">
    <h3 class="sc-h" data-split>Stills</h3>
    <div class="cr-ctrl">
      <span class="cr-n" data-cr-n>01 / 03</span>
      <button class="round" type="button" data-cr-prev aria-label="Previous still">${I.left}</button>
      <button class="round round-sky" type="button" data-cr-next aria-label="Next still">${I.right}</button>
    </div>
  </div>
  <div class="cr-view" data-cr-view>
    <ul class="cr-track" data-cr-track>${slides}
    </ul>
  </div>
</section>

<section class="ch ch-style" data-theme="light">
  <div class="wrap ch-grid">
    <h3 class="sc-h" data-split>The look</h3>
    <div class="ch-cols">
      <p class="sc-lead" data-lines>${k(f.style.lead)}</p>
      <p data-lines>${f.style.text}</p>
      <dl class="specs">${f.style.specs.map((x) => `<div class="spec" data-r="rise"><dt>${x.k}</dt><dd>${x.v}</dd></div>`).join('')}</dl>
    </div>
  </div>
  <div class="wrap"><ul class="swatches" aria-label="Colour palette">${f.style.palette.map((c) => `<li class="sw" style="--c:${c}" data-r="growUp"><span class="sw-hex">${c.toUpperCase()}</span></li>`).join('')}</ul></div>
</section>
</div>
${filmMq}
<div class="chap" id="results">
<section class="ch ch-results" data-theme="light">
  <div class="wrap ch-grid">
    <div class="ch-title"><span class="ch-n" data-r="growIn">4</span><h2 class="ch-h" data-split>The results</h2></div>
    <div class="ch-cols">
      <p class="sc-lead" data-lines>${k(f.after.lead)}</p>
      <p data-lines>${f.after.text}</p>
    </div>
  </div>
  <div class="wrap res-grid">
    <ul class="fig-grid">
      ${figures.map((x) => `<li class="fig-i" data-r="rise"><span class="fig-n" data-count>${x.n}</span><span class="fig-l">${x.l}</span></li>`).join('')}
    </ul>
    ${barChart(selRows, { title: `Festival selections: ${f.title} against our other films`, hi: f.slug })}
  </div>
</section>

<section class="pq" data-theme="light">
  <figure class="wrap pq-in">
    <blockquote><p data-lines>${f.after.quote.text}</p></blockquote>
    <figcaption data-r="rise"><span>${f.after.quote.by}</span> ${soft(f.after.quote.role)}</figcaption>
  </figure>
</section>
</div>

<section class="rel" data-theme="light">
  <div class="wrap">
    <h2 class="sc-h" data-split>More films</h2>
    <ul class="rel-grid">${related}
    </ul>
  </div>
</section>
${ctaBand(`Your film ${soft('could be next.')}`, 'We take on one new feature a year and a handful of documentaries. Tell us what you are working on.')}
</div>

<div class="lightbox" data-lb hidden>
  <div class="lb-scrim" data-lb-close></div>
  <div class="lb-box" role="dialog" aria-modal="true" aria-label="${esc(f.title)} stills">
    <div class="lb-stage" data-lb-stage></div>
    <button class="round lb-x" type="button" data-lb-close aria-label="Close">${I.x}</button>
    <button class="round lb-prev" type="button" data-lb-prev aria-label="Previous still">${I.left}</button>
    <button class="round lb-next" type="button" data-lb-next aria-label="Next still">${I.right}</button>
    <p class="lb-n" data-lb-n></p>
  </div>
</div>`;
  return page({
    file: `work/${f.slug}.html`,
    title: `${f.title} (${f.year})`,
    desc: `${f.title} (${f.en}), ${f.kind.toLowerCase()} by Havenlicht, ${f.year}. ${plain(f.logline)}`,
    current: 'work',
    body,
    bodyClass: 'p-film',
    style: `--fa:${f.tints[0]};--fb:${f.tints[1]}`,
  });
}

// ---------- STUDIO ----------
function studioPage() {
  const people = team.map((p, i) => `
    <li class="person" data-r="${['rise', 'dropTilt', 'rise', 'dropTilt'][i % 4]}">
      <div class="person-card" data-tilt tabindex="0">
        ${ph(`team-${p.name.toLowerCase().replace(/[^a-z]+/g, '-')}`, `${p.name} at work`, p.tints, '4/5')}
        <div class="person-bio"><p>${p.bio}</p></div>
        <i class="vf" aria-hidden="true"></i>
      </div>
      <p class="person-name">${p.name}</p>
      <p class="person-role mono">${p.role}</p>
    </li>`).join('');
  const steps = [
    { t: 'Develop', who: 'Tjeerd Halsema', d: 'Months, sometimes years. We visit the place before we write a word, and we only go ahead when the story could not be set anywhere else.', tints: ['#5d7183', '#1c262f'] },
    { t: 'Shoot', who: 'Daan Oosterhout', d: 'Small crews, real locations, as much natural light as the story allows. The director and Sem plan every frame together, then keep space for the weather.', tints: ['#c9853f', '#14161c'] },
    { t: 'Finish', who: 'Fenna Kooistra', d: 'Editing, sound and colour all happen in the silo, one floor apart, so the film never leaves the building until it goes to a festival.', tints: ['#8db8e2', '#2c4f73'] },
  ];
  const stack = steps.map((s, i) => `
    <li class="stack-card" data-stack-card>
      <div class="stack-in">
        <div class="stack-copy">
          <span class="stack-n mono">${i + 1} of ${steps.length}</span>
          <h3 class="stack-t">${s.t}</h3>
          <p>${s.d}</p>
        </div>
        <div class="stack-img">${ph(`team-${slugify(s.who)}`, `${s.t}: ${s.who} at work`, memberOf(s.who).tints, '4/3')}</div>
      </div>
    </li>`).join('');
  const hire = facilities.map((f, i) => `
    <li class="hire-item acc-panel" data-acc-panel>
      <button class="acc-head hire-head" type="button" aria-expanded="false" aria-controls="hire-${i}">
        <span class="acc-title">${f.title}</span><span class="hire-price mono">${f.price}</span><span class="acc-plus">${I.plus}</span>
      </button>
      <div class="acc-body" id="hire-${i}"><div class="acc-inner">
        <div class="hire-body">
          <p>${f.text}</p>
          <div class="hire-img">${ph(`hire-${f.title.toLowerCase().replace(/[^a-z]+/g, '-')}`, f.title, f.tints, '16/9')}</div>
          ${btn('contact.html#enquiry', 'Start an enquiry', { cls: 'btn-sm' })}
        </div>
      </div></div>
    </li>`).join('');
  const hist = history.map((h, i) => `
      <li class="tl-item${i === 0 ? ' is-on' : ''}" data-tl-item data-year="${h.year}">
        <h3 class="tl-title">${h.title}</h3>
        <p>${h.text}</p>
      </li>`).join('');

  const body = `
<section class="pagehead pagehead-studio" data-theme="light">
  <div class="wrap">
    <h1 class="head head-xxl" data-react data-split>We work from a grain silo ${soft('on the Maashaven.')}</h1>
  </div>
  <div class="studio-hero wrap">${media('statement-2', 'The Maassilo from across the water', ['#5f8fbf', '#1f3f66'], '21/9', { r: 'clipUp', parallax: '.12', eager: true })}</div>
  <div class="wrap studio-intro">
    <p class="lead" data-scrub>Havenlicht started in a garage in Katendrecht in 2009 with ${k('one borrowed camera')}. Today we are nine people, a stage, a grading room and a camera on the roof, all inside an old grain silo looking over the river we keep filming.</p>
  </div>
</section>

<section class="tl" data-theme="light" data-timeline>
  <div class="tl-pin wrap">
    <div class="tl-year" aria-hidden="true"><span class="odo odo-xl" data-tl-odo>2009</span></div>
    <ol class="tl-list">${hist}
    </ol>
    <div class="tl-bar" aria-hidden="true"><i data-tl-bar></i></div>
  </div>
</section>

${marquee([...team.slice(0, 4).map((p) => p.name.split(' ')[0]), { img: ['footer-maas', 'The Maas at dusk from the silo roof', ['#5f8fbf', '#121519']] }, ...team.slice(4).map((p) => p.name.split(' ')[0])], { label: 'The team', cls: 'mq-big', dir: -1 })}
<section class="people tx-reed" data-theme="light">
  <div class="wrap">
    <h2 class="head head-l" data-react data-split>Nine people, ${soft('one river view.')}</h2>
    <ul class="people-grid">${people}
    </ul>
  </div>
</section>

<section class="process" data-theme="light">
  <div class="wrap">
    <h2 class="head head-l" data-react data-split>How a film ${soft('gets made here.')}</h2>
  </div>
  <ol class="stack wrap" data-stack>${stack}
  </ol>
</section>

<section class="hire" id="hire" data-theme="light">
  <div class="wrap hire-grid">
    <div>
      <h2 class="head head-l" data-react data-split>Hire ${soft('the silo.')}</h2>
      <p class="lead" data-lines>When we are not shooting, our stage, grading room and camera kit are open to other productions.</p>
    </div>
    <ul class="hire-list" data-acc="single">${hire}
    </ul>
  </div>
</section>

${ctaBand(`Come and see ${soft('the view.')}`, 'Visits by appointment, Monday to Friday. Coffee is on us.')}`;
  return page({ file: 'studio.html', title: 'Studio', desc: 'Havenlicht works from the Maassilo on the Maashaven in Rotterdam: nine people, Stage One, a grading room and camera kit for hire.', current: 'studio', body, bodyClass: 'p-studio' });
}


// Detailed street map of the Maashaven, drawn as SVG so it stays sharp and can animate.
function mapSVG() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const water = (x, y) => (y > 24 + x * -0.02 && y < 210 - x * 0.012) || (x > 292 && x < 628 && y < 446) || (x > 766 && x < 1012 && y < 388);
  const blocks = [];
  const zones = [[0, 236, 262, 600, 44, 34], [284, 486, 1200, 600, 52, 30], [660, 236, 756, 448, 30, 30], [1024, 214, 1200, 468, 40, 36], [660, 470, 1200, 486, 60, 12], [0, 0, 1200, 30, 70, 28]];
  zones.forEach(([x0, y0, x1, y1, sw, sh]) => {
    for (let x = x0 + 6; x < x1 - 10; x += sw) for (let y = y0 + 6; y < y1 - 8; y += sh) {
      const w = sw - 8 - rnd() * 8, h = sh - 8 - rnd() * 6;
      if (w < 8 || h < 6 || water(x + w / 2, y + h / 2)) continue;
      blocks.push(`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="2"/>`);
    }
  });
  const streets = [
    ['M0 228 C 120 230 200 226 290 222', 'Maashaven Noordzijde'], ['M270 222 L268 600', 'Dorpsweg'], ['M640 228 L646 600', 'Brielselaan'],
    ['M0 478 L1200 478', 'Maashaven Zuidzijde'], ['M0 560 C 300 552 700 568 1200 548', 'Pleinweg'], ['M760 210 L764 470', 'Rechter Rijndijk'],
    ['M1018 200 L1030 600', 'Posthumalaan'], ['M120 230 L128 600', 'Wolphaertsbocht'], ['M880 478 L900 600', 'Hillelaan'], ['M0 18 C 400 6 800 10 1200 0', 'Westzeedijk'],
  ];
  const minor = [];
  for (let x = 40; x < 1200; x += 74) minor.push(`M${x} 486 L${x + 6} 600`);
  for (let y = 250; y < 470; y += 42) { minor.push(`M0 ${y} L262 ${y + 3}`); minor.push(`M656 ${y} L758 ${y}`); minor.push(`M1022 ${y - 20} L1200 ${y - 24}`); }
  const metro = 'M1060 0 L1066 236 C 1068 300 1000 380 920 420 L 700 512 C 660 528 630 560 600 600';
  const stations = [[1066, 236, 'Wilhelminaplein'], [918, 421, 'Rijnhaven'], [690, 516, 'Maashaven']];
  const route = 'M690 516 L652 492 L652 476 L600 470 L586 458';
  return `
  <svg class="map-svg" viewBox="0 0 1200 600" role="img" aria-labelledby="map-t">
    <title id="map-t">Map of the Maashaven in Rotterdam-Zuid. Havenlicht is in the Maassilo on the south-east corner of the basin, five minutes on foot from metro station Maashaven.</title>
    <rect class="m-land" width="1200" height="600"/>
    <g class="m-blocks" data-map-layer="4">${blocks.join('')}</g>
    <rect class="m-park" x="292" y="500" width="150" height="46" rx="6"/>
    <path class="m-water" d="M0 24 C 300 8 700 20 1200 0 L1200 196 C 900 206 600 214 300 208 L0 214 Z M292 200 L292 438 Q292 446 300 446 L620 446 Q628 446 628 438 L628 210 Z M766 202 L766 380 Q766 388 774 388 L1004 388 Q1012 388 1012 380 L1012 200 Z"/>
    <g class="m-ripples" aria-hidden="true">${[80, 120, 160].map((y, i) => `<path d="M${40 + i * 90} ${y} q 30 -6 60 0 t 60 0" />`).join('')}<path d="M360 300 q 30 -6 60 0 t 60 0"/><path d="M820 280 q 30 -6 60 0 t 60 0"/></g>
    <g class="m-minor">${minor.map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</g>
    <g class="m-streets">${streets.map(([d], i) => `<path id="st-${i}" d="${d}" pathLength="1"/>`).join('')}</g>
    <path class="m-tunnel" d="M170 30 L178 214"/>
    <g class="m-bridge"><path d="M1102 22 L1084 200"/><path class="m-pylon" d="M1094 100 L1112 50"/></g>
    <path class="m-metro" d="${metro}" pathLength="1"/>
    ${stations.map(([x, y, n]) => `<g class="m-stn"><circle cx="${x}" cy="${y}" r="7"/><text x="${x + 14}" y="${y + 5}">${n}</text></g>`).join('')}
    <g class="m-labels">
      <text class="m-big" x="460" y="120" text-anchor="middle">Nieuwe Maas</text>
      <text class="m-mid" x="460" y="330" text-anchor="middle">Maashaven</text>
      <text class="m-mid" x="889" y="300" text-anchor="middle">Rijnhaven</text>
      <text class="m-area" x="708" y="330" text-anchor="middle" transform="rotate(-90 708 330)">Katendrecht</text>
      <text class="m-area" x="1110" y="330" text-anchor="middle">Kop van Zuid</text>
      <text class="m-area" x="130" y="380" text-anchor="middle">Tarwewijk</text>
      <text class="m-small" x="186" y="120">Maastunnel</text>
      <text class="m-small" x="1110" y="140">Erasmusbrug</text>
      <text class="m-small" x="367" y="528" text-anchor="middle">Speelpark</text>
      ${streets.map(([, n], i) => (i % 2 || i > 7 ? '' : `<text class="m-st"><textPath href="#st-${i}" startOffset="${[30, 52, 46, 8, 12, 0, 0, 0][i]}%">${n}</textPath></text>`)).join('')}
    </g>
    <path class="m-route" d="${route}" pathLength="1"/>
    <g class="m-pin" transform="translate(586 458)" data-map-pin>
      <circle class="m-pulse" r="12"/>
      <path d="M0 0 C -14 -16 -16 -24 -16 -30 A 16 16 0 1 1 16 -30 C 16 -24 14 -16 0 0 Z"/>
      <circle cx="0" cy="-30" r="5.5" class="m-pin-dot"/>
    </g>
    <g class="m-tag" transform="translate(498 386)"><rect width="176" height="44" rx="22"/><text x="88" y="28" text-anchor="middle">Havenlicht, Maassilo</text></g>
    <g class="m-compass" transform="translate(1140 548)"><circle r="22"/><path d="M0 -15 L6 4 L0 0 L-6 4 Z"/><text y="-28" text-anchor="middle">N</text></g>
    <g class="m-scale" transform="translate(940 586)"><path d="M0 0 H120 M0 -5 V5 M60 -3 V3 M120 -5 V5"/><text x="0" y="-12">0</text><text x="120" y="-12" text-anchor="middle">250 m</text></g>
  </svg>`;
}

// ---------- CONTACT ----------
function contact() {
  const body = `
<section class="pagehead pagehead-contact" data-theme="light">
  <div class="wrap contact-grid">
    <div class="contact-intro">
      <h1 class="head head-xxl" data-react data-split>Tell us about ${soft('your film.')}</h1>
      <p class="lead" data-lines>We answer every enquiry within two weeks. For scripts, read the note in the questions below first.</p>
      <dl class="contact-dl" data-r="rise">
        <div><dt class="mono">Email</dt><dd><a class="ulink" href="mailto:${studio.email}">${studio.email}</a></dd></div>
        <div><dt class="mono">Phone</dt><dd><a class="ulink" href="tel:${studio.phoneHref}">${studio.phone}</a></dd></div>
        <div><dt class="mono">Studio</dt><dd>${studio.address.join('<br>')}</dd></div>
        <div><dt class="mono">Hours</dt><dd>${studio.hours}</dd></div>
      </dl>
    </div>
    <form class="form" id="enquiry" novalidate data-form data-to="${studio.email}" data-r="rise">
      <div class="form-steps" data-form-body>
        <div class="field">
          <label for="f-name">Your name</label>
          <input id="f-name" name="name" type="text" autocomplete="name" required aria-describedby="f-name-err">
          <p class="field-err" id="f-name-err"></p>
        </div>
        <div class="field">
          <label for="f-email">Email</label>
          <input id="f-email" name="email" type="email" autocomplete="email" required aria-describedby="f-email-err">
          <p class="field-err" id="f-email-err"></p>
        </div>
        <fieldset class="field">
          <legend>What is it about?</legend>
          <div class="chips chips-form">
            ${enquiryTypes.map((t, i) => `<label class="chip chip-radio"><input type="radio" name="type" value="${t}"${i === 0 ? ' checked' : ''}><span>${t}</span></label>`).join('')}
          </div>
        </fieldset>
        <div class="field">
          <label for="f-msg">Your message</label>
          <textarea id="f-msg" name="message" rows="5" required aria-describedby="f-msg-help f-msg-err"></textarea>
          <p class="field-help" id="f-msg-help">A few lines is enough: what it is, where, and roughly when.</p>
          <p class="field-err" id="f-msg-err"></p>
        </div>
        <button class="btn btn-submit" type="submit" data-magnetic><span class="btn-fill" aria-hidden="true"></span><span class="btn-label" data-roll>Send enquiry</span><span class="btn-ico">${I.arrow}</span></button>
        <p class="field-help">Sending opens your email app with the message filled in, addressed to ${studio.email}.</p>
      </div>
      <div class="form-done" data-form-done hidden tabindex="-1">
        <p class="head head-m">Your email is ready to send.</p>
        <p>Check your email app and press send. If nothing opened, write to <a class="ulink" href="mailto:${studio.email}">${studio.email}</a> and we will reply within two weeks.</p>
        <button class="ulink" type="button" data-form-reset>Write another enquiry</button>
      </div>
    </form>
  </div>
</section>

<section class="map" data-theme="light">
 <div class="map-box wrap" data-r="growIn">
  <div class="map-media" data-map>${mapSVG()}</div>
  <div class="map-card">
    <p class="head head-m">Metro D or E to ${k('Maashaven')}, then five minutes along the water.</p>
    <a class="btn btn-light btn-sm" href="https://maps.google.com/?q=Maassilo+Rotterdam" rel="noopener" data-magnetic><span class="btn-fill" aria-hidden="true"></span><span class="btn-label" data-roll>Open in maps</span><span class="btn-ico">${I.arrow}</span></a>
  </div>
 </div>
</section>

${marquee(['Scripts', 'Commissions', 'Stage hire', { img: ['silo-roof', 'The roof camera', ['#8db8e2', '#2c4f73']] }, 'Press', 'Visits'], { label: 'What to write to us about', cls: 'mq-big' })}
<section class="faq tx-cloth" data-theme="light">
  <div class="wrap faq-grid">
    <h2 class="head head-l" data-react data-split>Questions ${soft('we get a lot.')}</h2>
    <ul class="faq-list" data-acc="single">
      ${faq.map((x, i) => `<li class="acc-panel" data-acc-panel><button class="acc-head" type="button" aria-expanded="false" aria-controls="faq-${i}"><span class="acc-title">${x.q}</span><span class="acc-plus">${I.plus}</span></button><div class="acc-body" id="faq-${i}"><div class="acc-inner"><p>${x.a}</p></div></div></li>`).join('')}
    </ul>
  </div>
</section>`;
  return page({ file: 'contact.html', title: 'Contact', desc: 'Start an enquiry with Havenlicht, a film studio in the Maassilo, Rotterdam. Features, series, commissions and studio hire.', current: 'contact', body, bodyClass: 'p-contact' });
}

function notFound() {
  const body = `
<section class="nf" data-theme="light">
  <div class="wrap">
    <p class="mono nf-tc">00:04:04:00</p>
    <h1 class="head head-xxl" data-react data-split>This scene ${soft('was cut.')}</h1>
    <p class="lead">The page you asked for does not exist, or it moved. The films are still here.</p>
    ${btn('{{R}}work.html', 'See the films', { cls: 'btn-light' })}
  </div>
</section>`;
  return page({ file: '404.html', title: 'Page not found', desc: 'This page does not exist.', body, bodyClass: 'p-404' });
}

// ---------- run ----------
const at = (n, fn) => { curPage = n; preloads = []; return fn(); };
const files = [at('home', home), at('work', work), ...films.map((f, i) => at(f.slug, () => film(f, i))), at('studio', studioPage), at('contact', contact), at('404', notFound)];
fs.mkdirSync(IMG_DIR, { recursive: true });
const list = slots.map((s) => `| \`${s.key}\` | ${s.label} | ${s.ratio.replace('/', ':')} |`).join('\n');
fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
// Each photo may appear at most twice across the whole site, and the site holds at most 60 photos (the hero camera included).
const over = Object.entries(where).filter(([, v]) => v.length > 2);
if (over.length) console.warn('Photos shown more than twice:', over.map(([key, v]) => `${key} (${v.join(', ')})`).join('; '));
if (Object.keys(where).length + 1 > 60) console.warn(`The site uses ${Object.keys(where).length + 1} photos, more than 60.`);
fs.writeFileSync(path.join(ROOT, 'docs', 'image-uses.json'), JSON.stringify(uses, null, 1));
fs.writeFileSync(path.join(ROOT, 'docs', 'IMAGE-SLOTS.md'), `# Image slots\n\nDrop a photo into this folder named after its slot (for example \`zoutwater-cover.jpg\`; .avif, .webp, .jpg, .jpeg or .png all work) and run \`npm run build\`. The tinted placeholder is replaced automatically.\n\nTwo hero files are special: \`hero-sky\` (16:9 photo of a sky or building) replaces the drawn sky, and \`hero-camera.png\` (transparent cut-out of a cinema camera, side view, about 1640 x 1080) replaces the drawn camera.\n\n| Slot | What it shows | Ratio |\n|---|---|---|\n| \`hero-sky\` | Sky over the Maashaven | 16:9 |\n| \`hero-camera\` | Cinema camera cut-out, transparent PNG | 3:2 |\n${list}\n`);
fs.writeFileSync(path.join(ROOT, '.pages.json'), JSON.stringify(files));
console.log(`Generated ${files.length} pages, ${slots.length} image slots.`);
