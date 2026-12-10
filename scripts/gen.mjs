// Generates every HTML page from src/data.js so all content is real HTML (fast, indexable, works without JS).
// Run: node scripts/gen.mjs   (npm run dev / npm run build call it for you)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { studio, films, team, disciplines, facilities, history, quotes, festivals, faq, enquiryTypes } from '../src/data.js';

// Emphasis markup in the copy: **x** is bold in the accent colour, __x__ is bold only.
const md = (v) => (typeof v === 'string'
  ? v.replace(/\*\*(.+?)\*\*/g, '<strong class="k">$1</strong>').replace(/__(.+?)__/g, '<strong class="b">$1</strong>')
  : Array.isArray(v) ? v.map(md) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, md(b)])) : v);
const plain = (v) => String(v).replace(/<[^>]+>/g, '');
films.forEach((f, i) => { films[i] = md(f); });
quotes.forEach((q, i) => { quotes[i] = md(q); });

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMG_DIR = path.join(ROOT, 'public', 'img');
const SITE_URL = process.env.SITE_URL || '';

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (name) => {
  const svg = fs.readFileSync(path.join(ROOT, 'node_modules/@phosphor-icons/core/assets/regular', `${name}.svg`), 'utf8');
  return svg.replace('<svg ', '<svg class="ico" aria-hidden="true" focusable="false" ');
};
const I = { arrow: icon('arrow-up-right'), right: icon('arrow-right'), left: icon('arrow-left'), play: icon('play'), plus: icon('plus'), x: icon('x'), list: icon('list'), grid: icon('grid-four') };

// Real photo if one exists in public/img (any of these extensions), otherwise a tinted placeholder.
const EXT = ['avif', 'webp', 'jpg', 'jpeg', 'png'];
const imgFile = (key) => {
  for (const e of EXT) if (fs.existsSync(path.join(IMG_DIR, `${key}.${e}`))) return `${key}.${e}`;
  return null;
};
const slots = []; // collected for public/img/SLOTS.md
function ph(key, label, tints, ratio = '3/2', { eager = false, alt, tag = 'div' } = {}) {
  if (!slots.find((s) => s.key === key)) slots.push({ key, label, ratio });
  const file = imgFile(key);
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

function footer() {
  const letters = [...'Havenlicht'].map((c) => `<span class="wm-ch">${c}</span>`).join('');
  return `
<footer class="foot" data-theme="dark">
  <div class="foot-grid">
    <nav class="foot-col" aria-label="Footer">
      <h2 class="foot-h">Site</h2>
      <p><a class="flink" href="{{R}}index.html">Home</a><br><a class="flink" href="{{R}}work.html">Work</a><br><a class="flink" href="{{R}}studio.html">Studio</a><br><a class="flink" href="{{R}}contact.html">Contact</a></p>
    </nav>
    <div class="foot-col">
      <h2 class="foot-h">Films</h2>
      <p>${films.slice(-4).reverse().map((f) => `<a class="flink" href="${filmHref(f)}">${f.title}</a>`).join('<br>')}</p>
    </div>
    <div class="foot-lead">
      <p class="foot-big">Bring us <span class="soft">a story worth filming.</span></p>
      <p class="foot-note">We read every enquiry and answer within two weeks.</p>
      ${btn('{{R}}contact.html#enquiry', 'Start an enquiry', { cls: 'btn-sky' })}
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

function page({ file, title, desc, current = '', body, bodyClass = '', style = '' }) {
  const depth = file.split('/').length - 1;
  const R = depth ? '../'.repeat(depth) : '';
  const full = title ? `${title} | Havenlicht` : 'Havenlicht, film studio in Rotterdam';
  const html = `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="claude:search" content="Website for Havenlicht, a fictional independent film studio in Rotterdam. Visitors browse eight films with their story, development, visual style and release, meet the team, hire the studio and send an enquiry. Cinematic light and dark sections, huge condensed type, a camera over a sky in the hero, viewfinder frames and scroll animation. A film production company portfolio site.">
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0f1216">
<meta name="color-scheme" content="light dark">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE_URL}img/og.jpg">
<link rel="icon" href="${R}favicon.svg" type="image/svg+xml">
<script>(function(d){d.classList.replace('no-js','js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion');try{if(sessionStorage.getItem('hl-cut'))d.classList.add('is-cut')}catch(e){}if(!d.classList.contains('is-cut'))d.classList.add('is-welcome')})(document.documentElement)</script>
<script type="module" src="/src/main.js"></script>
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
<div class="grain" aria-hidden="true"></div>
<div class="sbar" aria-hidden="true"><i class="sbar-thumb"></i></div>
<div class="follow" aria-hidden="true"><span class="follow-label"></span></div>
${nav(current)}
<main id="main" tabindex="-1">
${body}
</main>
${footer()}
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
const ctaBand = (key, label, tints, head, text) => `
<section class="banner-sec" data-theme="light">
  <div class="banner wrap" data-r="growIn">
    <div class="banner-media" data-parallax=".1">${ph(key, label, tints, '16/9')}</div>
    <div class="banner-scrim" aria-hidden="true"></div>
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
  const fitImgs = allDisc.map((d, i) => `<div class="fit-img${i === 0 ? ' is-on' : ''}" data-fit-img>${ph(`discipline-${d.title.toLowerCase()}`, `${d.title}: on set`, d.tints, '16/10')}</div>`).join('');
  const fitTexts = allDisc.map((d, i) => `<p class="fit-text${i === 0 ? ' is-on' : ''}" data-fit-text>${d.text}</p>`).join('');

  const fest = festivals.map((f, i) => `<span class="mq-item${i % 4 === 3 ? ' is-strong' : ''}">${f}</span><span class="mq-sep" aria-hidden="true"></span>`).join('');

  const q = quotes.map((x, i) => `
      <figure class="vq" data-quote style="--i:${i}">
        <blockquote><p>${x.text}</p></blockquote>
        <figcaption>${ph(`voice-${i + 1}`, '', x.tints, '1/1', { alt: `Portrait: ${x.by}` })}<span><span class="vq-by">${x.by}</span><span class="vq-role">${x.role}</span></span></figcaption>
      </figure>`).join('');
  const qImgs = quotes.map((x, i) => `<div class="vq-img${i === 0 ? ' is-on' : ''}" data-quote-img>${ph(`voice-wide-${i + 1}`, `${x.by} at a screening`, x.tints, '4/5')}</div>`).join('');

  const nacht = films.find((f) => f.slug === 'de-nachtpont');

  const body = `
<section class="hero" data-theme="dark" data-hero>
  <div class="hero-layer hero-sky" data-depth="2">${imgFile('hero-sky') ? ph('hero-sky', 'Sky over the Maashaven', ['#5f8fbf', '#1f3f66'], '16/9', { eager: true }) : '<div class="sky-fill"></div>'}</div>
  <div class="hero-layer hero-clouds far" data-depth="6" aria-hidden="true"><svg><filter id="cf"><feTurbulence type="fractalNoise" baseFrequency=".0032 .009" numOctaves="5" seed="11"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.3 0 0 0 -1.02"/></filter><rect width="100%" height="100%" filter="url(#cf)"/></svg></div>
  <div class="hero-lines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="hero-wm hero-layer" data-depth="9" aria-hidden="true">Havenlicht</div>
  <h1 class="hero-title hero-layer" data-depth="14">
    <span class="sr-only">Havenlicht: cinema from the harbour of Rotterdam</span>
    <span class="ht" aria-hidden="true" data-react="hero"><span class="ht-l">Cinema from</span><span class="ht-l">the harbour</span><span class="ht-l soft">of Rotterdam</span></span>
  </h1>
  <div class="hero-layer hero-clouds near" data-depth="20" aria-hidden="true"><svg><filter id="cn"><feTurbulence type="fractalNoise" baseFrequency=".0026 .008" numOctaves="5" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.5 0 0 0 -1.35"/></filter><rect width="100%" height="100%" filter="url(#cn)"/></svg></div>
  <div class="hero-layer hero-camera" data-depth="40" data-cam>
    ${imgFile('hero-camera') ? `<img src="{{R}}img/${imgFile('hero-camera')}" alt="" fetchpriority="high">` : cameraSVG}
  </div>
  <a class="hero-polaroid hero-layer" data-depth="30" href="${filmHref(nacht)}" data-hero-in>
    ${ph('hero-polaroid', 'De Nachtpont: the ferry', nacht.tints, '4/5')}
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
      <span class="pill" aria-hidden="true">${ph('pill-harbour', 'Harbour', ['#5d7183', '#1c262f'], '2/1', { tag: 'span' })}</span> harbour at night, a
      <span class="pill" aria-hidden="true">${ph('pill-river', 'River', ['#d0a46a', '#3e3324'], '2/1', { tag: 'span' })}</span> river running dry, a
      <span class="pill" aria-hidden="true">${ph('pill-sky', 'Sky', ['#8db8e2', '#2c4f73'], '2/1', { tag: 'span' })}</span> sky over our own roof.
    </p>
    <div class="story-photo sp-big" data-parallax="-.12">${media('statement-1', 'Maren on the deck of the Hendrika, 2009', ['#8db8e2', '#2c4f73'], '4/5', { r: 'dropTilt', parallax: '.05' })}</div>
    <div class="story-photo sp-back" data-parallax="-.05" aria-hidden="true">${ph('statement-3', 'Harbour cranes at dawn', ['#a9c9e6', '#5f8fbf'], '4/5')}</div>
    <div class="story-photo sp-small" data-parallax=".2">${media('statement-2', 'The silo from the water', ['#5f8fbf', '#1f3f66'], '1/1', { r: 'clipUp', parallax: '.05' })}</div>
    <div class="story-left" data-r="rise">
      <a class="round round-sky" href="studio.html" aria-label="About the studio">${I.right}</a>
      <p>Nine people on the sixth floor of a grain silo, making one feature at a time.</p>
    </div>
    <p class="story-right" data-lines>Every film is shot where its story happens, and finished in the same building we start it in.</p>
  </div>
</section>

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

<section class="voices" data-theme="light" data-quotes>
  <div class="wrap voices-grid">
    <h2 class="head head-l voices-h" data-react data-split>Real critics. ${soft('Real audiences.')}</h2>
    <div class="voices-img" data-r="clipUp">${qImgs}<i class="vf" aria-hidden="true"></i></div>
    <div class="voices-q" aria-live="polite">${q}</div>
    <div class="voices-nav">
      <button class="round" type="button" data-quote-prev aria-label="Previous quotes">${I.left}</button>
      <button class="round round-sky" type="button" data-quote-next aria-label="Next quotes">${I.right}</button>
    </div>
  </div>
</section>

<section class="marquee" data-theme="light" aria-label="Festivals our films have screened at">
  <div class="mq-track" data-marquee><div class="mq-set">${fest}</div><div class="mq-set" aria-hidden="true">${fest}</div></div>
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
        ${media(`${f.slug}-cover`, `${f.title}: key still`, f.tints, ratios[i], { r: i % 2 ? 'clipL' : 'clipUp' })}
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
<section class="wk" data-theme="light">
  <ul class="wk-grid wrap" data-work>${cards}
  </ul>
  <p class="wk-empty wrap mono" hidden data-work-empty>No films of this kind yet. Choose another filter.</p>
  <div class="hl-float" aria-hidden="true" data-wk-float></div>
</section>
${ctaBand('cta-work', 'Stage One, lit for a night scene', ['#4b5560', '#15191e'], `Your film ${soft('could be next.')}`, 'Features, series and four commissions a year. Tell us what you are making.')}`;
  return page({ file: 'work.html', title: 'Work', desc: 'Eight films by Havenlicht, from Zoutwater (2011) to De Nachtpont (2025): features, documentaries, a series, a short and a commission.', current: 'work', body, bodyClass: 'p-work' });
}

// ---------- FILM PAGES ----------
function film(f, i) {
  const next = films[(i + 1) % films.length], next2 = films[(i + 2) % films.length];
  const hashOf = { Feature: 'features', Documentary: 'documentary', Series: 'series', Commission: 'commissions', Short: 'shorts' };
  const stills = [
    ['still-1', 'Opening scene', '16/10'], ['still-2', 'Close-up', '4/5'], ['still-3', 'The location', '4/3'],
    ['still-4', 'Wide', '16/9'], ['still-5', 'Night', '4/5'], ['still-6', 'Final shot', '3/2'],
  ];
  const slides = stills.map(([s, l, r], j) => `
        <li class="cr-slide" style="--ar:${r}"><button class="st-btn" type="button" data-lightbox="${j}" data-cursor="View" aria-label="Open ${l.toLowerCase()} full screen">${ph(`${f.slug}-${s}`, `${f.title}: ${l}`, j % 2 ? [f.tints[1], f.tints[0]] : f.tints, r)}<span class="vf" aria-hidden="true"></span></button><p class="cr-cap"><span>${String(j + 1).padStart(2, '0')}</span> ${l}</p></li>`).join('');
  const figures = [
    ...f.after.facts.map((x) => ({ n: x.n, l: x.label })),
    { n: f.runtime, l: 'Running time' },
    { n: String(f.year), l: 'Year of release' },
    { n: String(f.credits.length), l: 'Names in the credits' },
  ];
  const sec = (id, title, inner, cls = '') => `
<section class="sc ${cls}" id="${id}" data-theme="light" data-spy>
  <div class="wrap sc-grid">
    <h2 class="sc-h" data-split>${title}</h2>
    <div class="sc-body">${inner}</div>
  </div>
</section>`;
  const related = [next, next2].map((x) => `
      <li><a class="rel-card" href="${filmHref(x)}">
        <span class="media rel-img" data-r="clipUp">${ph(`${x.slug}-cover`, `${x.title}: key still`, x.tints, '3/2')}<span class="vf" aria-hidden="true"></span></span>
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
    <ul>${['Story', 'Before', 'Style', 'After', 'Figures', 'Credits'].map((x) => `<li><a href="#${x.toLowerCase()}">${x}</a></li>`).join('')}</ul>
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
${sec('story', 'The story', f.story.map((p) => `<p data-lines>${p}</p>`).join(''))}

<section class="gal" data-theme="light">
  <div class="wrap gal-grid">
    <div class="gal-a media" data-r="clipUp">${ph(`${f.slug}-still-story`, `${f.title}: the main character`, f.tints, '16/9')}</div>
    <div class="gal-b media" data-r="clipUp">${ph(`${f.slug}-bts-1`, `${f.title}: behind the scenes`, [f.tints[1], f.tints[0]], '4/5')}</div>
    <div class="gal-c media" data-r="clipUp">${ph(`${f.slug}-bts-2`, `${f.title}: on set`, f.tints, '4/3')}</div>
  </div>
</section>
${sec('before', 'Before', `
      <p class="sc-lead" data-lines>${k(f.before.lead)}</p>
      <p data-lines>${f.before.text}</p>
      <ol class="mile" data-mile>
        ${f.before.milestones.map((m) => `<li class="mile-i" data-r="rise"><span class="mile-d">${m.date}</span><span class="mile-t">${m.text}</span></li>`).join('')}
      </ol>`)}

<section class="cr" data-theme="light" data-carousel>
  <div class="wrap cr-head">
    <h2 class="sc-h" data-split>Stills</h2>
    <div class="cr-ctrl">
      <span class="cr-n" data-cr-n>01 / 06</span>
      <button class="round" type="button" data-cr-prev aria-label="Previous still">${I.left}</button>
      <button class="round round-sky" type="button" data-cr-next aria-label="Next still">${I.right}</button>
    </div>
  </div>
  <div class="cr-view" data-cr-view>
    <ul class="cr-track" data-cr-track>${slides}
    </ul>
  </div>
</section>
${sec('style', 'The style', `
      <p class="sc-lead" data-lines>${k(f.style.lead)}</p>
      <p data-lines>${f.style.text}</p>
      <dl class="specs">${f.style.specs.map((s) => `<div class="spec" data-r="rise"><dt>${s.k}</dt><dd>${s.v}</dd></div>`).join('')}</dl>
      <ul class="swatches" aria-label="Colour palette">${f.style.palette.map((c) => `<li class="sw" style="--c:${c}" data-r="growUp"><span class="sw-hex">${c.toUpperCase()}</span></li>`).join('')}</ul>`)}

<section class="pq" data-theme="light">
  <figure class="wrap pq-in">
    <blockquote><p data-lines>${f.after.quote.text}</p></blockquote>
    <figcaption data-r="rise"><span>${f.after.quote.by}</span> ${soft(f.after.quote.role)}</figcaption>
  </figure>
</section>
${sec('after', 'After', `
      <p class="sc-lead" data-lines>${k(f.after.lead)}</p>
      <p data-lines>${f.after.text}</p>`)}

<section class="fig" id="figures" data-theme="light" data-spy>
  <div class="wrap">
    <h2 class="sc-h" data-split>Facts and figures</h2>
    <ul class="fig-grid">
      ${figures.map((x) => `<li class="fig-i" data-r="rise"><span class="fig-n" data-count>${x.n}</span><span class="fig-l">${x.l}</span></li>`).join('')}
    </ul>
  </div>
</section>

<section class="sc cred" id="credits" data-theme="light" data-spy>
  <div class="wrap sc-grid">
    <h2 class="sc-h" data-split>Credits</h2>
    <dl class="cred-list sc-body">${f.credits.map((c) => `<div data-r="rise"><dt>${c.role}</dt><dd>${c.name}</dd></div>`).join('')}</dl>
  </div>
</section>

<section class="rel" data-theme="light">
  <div class="wrap">
    <h2 class="sc-h" data-split>More films</h2>
    <ul class="rel-grid">${related}
    </ul>
  </div>
</section>
${ctaBand(`film-cta`, 'The Maashaven from the silo roof', ['#5f8fbf', '#1f3f66'], `Your film ${soft('could be next.')}`, 'We take on one new feature a year and a handful of documentaries. Tell us what you are working on.')}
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
        ${ph(`team-${p.name.toLowerCase().replace(/[^a-z]+/g, '-')}`, `Portrait: ${p.name}`, p.tints, '4/5')}
        <div class="person-bio"><p>${p.bio}</p></div>
        <i class="vf" aria-hidden="true"></i>
      </div>
      <p class="person-name">${p.name}</p>
      <p class="person-role mono">${p.role}</p>
    </li>`).join('');
  const steps = [
    { t: 'Develop', d: 'Months, sometimes years. We visit the place before we write a word, and we only go ahead when the story could not be set anywhere else.', tints: ['#5d7183', '#1c262f'] },
    { t: 'Shoot', d: 'Small crews, real locations, as much natural light as the story allows. The director and Sem plan every frame together, then keep space for the weather.', tints: ['#c9853f', '#14161c'] },
    { t: 'Finish', d: 'Editing, sound and colour all happen in the silo, one floor apart, so the film never leaves the building until it goes to a festival.', tints: ['#8db8e2', '#2c4f73'] },
  ];
  const stack = steps.map((s, i) => `
    <li class="stack-card" data-stack-card>
      <div class="stack-in">
        <div class="stack-copy">
          <span class="stack-n mono">${i + 1} of ${steps.length}</span>
          <h3 class="stack-t">${s.t}</h3>
          <p>${s.d}</p>
        </div>
        <div class="stack-img">${ph(`process-${s.t.toLowerCase()}`, `${s.t}: in the studio`, s.tints, '4/3')}</div>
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
  <div class="studio-hero wrap">${media('studio-silo', 'The Maassilo from across the water', ['#8e8f8b', '#2a2b29'], '21/9', { r: 'clipUp', parallax: '.12', eager: true })}</div>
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

<section class="people" data-theme="light">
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

${ctaBand('cta-studio', 'View from the sixth floor over the Maashaven', ['#8db8e2', '#2c4f73'], `Come and see ${soft('the view.')}`, 'Visits by appointment, Monday to Friday. Coffee is on us.')}`;
  return page({ file: 'studio.html', title: 'Studio', desc: 'Havenlicht works from the Maassilo on the Maashaven in Rotterdam: nine people, Stage One, a grading room and camera kit for hire.', current: 'studio', body, bodyClass: 'p-studio' });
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
    <form class="form" id="enquiry" novalidate data-form data-r="rise">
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
  <div class="map-media" data-parallax=".1">${ph('map-maashaven', 'Map: the Maassilo on the Maashaven', ['#2c4f73', '#0f1a26'], '21/9')}</div>
  <div class="map-card">
    <p class="head head-m">Metro D or E to ${k('Maashaven')}, then five minutes along the water.</p>
    <a class="btn btn-light btn-sm" href="https://maps.google.com/?q=Maassilo+Rotterdam" rel="noopener" data-magnetic><span class="btn-fill" aria-hidden="true"></span><span class="btn-label" data-roll>Open in maps</span><span class="btn-ico">${I.arrow}</span></a>
  </div>
 </div>
</section>

<section class="faq" data-theme="light">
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
const files = [home(), work(), ...films.map(film), studioPage(), contact(), notFound()];
fs.mkdirSync(IMG_DIR, { recursive: true });
const list = slots.map((s) => `| \`${s.key}\` | ${s.label} | ${s.ratio.replace('/', ':')} |`).join('\n');
fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs', 'IMAGE-SLOTS.md'), `# Image slots\n\nDrop a photo into this folder named after its slot (for example \`zoutwater-cover.jpg\`; .avif, .webp, .jpg, .jpeg or .png all work) and run \`npm run build\`. The tinted placeholder is replaced automatically.\n\nTwo hero files are special: \`hero-sky\` (16:9 photo of a sky or building) replaces the drawn sky, and \`hero-camera.png\` (transparent cut-out of a cinema camera, side view, about 1640 x 1080) replaces the drawn camera.\n\n| Slot | What it shows | Ratio |\n|---|---|---|\n| \`hero-sky\` | Sky over the Maashaven | 16:9 |\n| \`hero-camera\` | Cinema camera cut-out, transparent PNG | 3:2 |\n${list}\n`);
fs.writeFileSync(path.join(ROOT, '.pages.json'), JSON.stringify(files));
console.log(`Generated ${files.length} pages, ${slots.length} image slots.`);
