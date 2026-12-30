# Handover guide

For the developers who take this site over and turn it into the studio's live, customer-facing website.
Read this first, then the README for the commands.

## What it is

A static site with no server and no database. `npm run build` writes plain HTML, CSS, JS and images to `dist/`,
which any static host can serve (it runs on GitHub Pages today).

```
src/data.js            most of the copy and data: studio details, the 8 films, team, FAQ, charts
scripts/gen.mjs        page templates: turns data.js into real HTML files (home, work, 8 film pages, studio, contact, 404)
vite.config.js         builds every generated page (the list comes from .pages.json, written by gen.mjs)
scripts/postbuild.mjs  after Vite: sitemap.xml, robots.txt, root-relative links in 404.html (needs SITE_URL)
scripts/check.mjs      npm run check: broken links, missing titles, descriptions, <h1> or alt text, missing photos
src/main.js            entry point: starts every motion module in order
src/js/*.js            one file per kind of motion (see the table below)
src/styles/main.css    design tokens at the top, then base layout and components
src/styles/v3.css      later sections and overrides, loaded after main.css (see "Known debts")
public/                copied to dist/ as is: photos, favicon, share image, the photo cache worker (sw.js)
photos/masters/        full-size cleaned originals of every photo; scripts/make-photos.py turns them into public/img/photos/
docs/                  this guide, image prompts and slot lists (the prompt tooling is only for regenerating photos)
```

The generated HTML files in the repository root and `work/` are build output and are git-ignored. Edit
`scripts/gen.mjs` or `src/data.js`, never the generated HTML.

### Build pipeline

1. `node scripts/gen.mjs` reads `src/data.js` and `public/img/photos.json` and writes the HTML pages.
2. `vite build` bundles CSS, JS and fonts and hashes their file names.
3. `node scripts/postbuild.mjs` adds the SEO files and fixes the 404 page (only when `SITE_URL` is set).

`SITE_URL` is set in `.github/workflows/deploy.yml` and `ci.yml`. **When the site moves to its own domain, change it
there** (for example `https://www.havenlicht.nl/`), or share cards, canonical links and the sitemap keep pointing at
the old address. Local builds without it still work.

### Motion modules

| File | What it does |
|---|---|
| `smooth.js` | Lenis smooth scroll driven by GSAP's ticker. Native scroll on touch devices and under reduced motion. |
| `welcome.js` | The four-second film-leader intro on every full page load. |
| `transitions.js` | Curtain between pages on in-site link clicks. |
| `hero.js` | Home and film-page heroes: pointer parallax, camera readout. |
| `react.js`, `split.js` | Letters that react to the pointer; word and letter splitting for reveals. |
| `reveal.js` | Scroll reveals, declared in the HTML with `data-r`, `data-lines`, `data-scrub`, `data-parallax`, `data-count`. |
| `sections.js`, `scenes.js` | Section-specific behaviour (reel strip, work filters, accordions, charts, map, form, footer). Each one returns early when its markup is not on the page. |
| `effects.js` | Halftone print-in, footer dot field, cursor pan, outlined ghost words, scroll-speed lean. |
| `images.js` | Photo loading order: first screen first, then the rest nearest-first. |
| `pointer.js`, `nav.js`, `env.js` | Buttons, cursor label, tilt cards, nav colour and mobile menu, shared flags and helpers. |

Every module respects `prefers-reduced-motion`. Performance has been tuned by hand (see "Do not undo" below).

## Editing content

- **Text, films, team, prices, FAQ, contact details:** `src/data.js`. In copy, `**words**` becomes bold in the
  accent colour and `__words__` becomes bold only.
- **Headings and section text that are not in data.js:** a good share of the page copy (section headings, hero
  lines, banners) is written straight into the templates in `scripts/gen.mjs`. Search that file for the text.
- **A new film:** add an entry to `films` in `src/data.js` with a new `slug`, add its count to `selections`,
  then add its photos (next point). The film page, the work index entry and the links are generated.
- **Photos:** put the full-size original in `photos/masters/` named `<number>-<slot>.jpg` (the slot names are listed in
  `docs/IMAGE-SLOTS.md`), run `python3 scripts/make-photos.py <slot>` (needs Python 3 with NumPy and a Pillow build that
  can write AVIF), then build. Check that `public/img/photos.json` still has every key (`npm run check` does this).
  **If you replace a photo under the same name, raise `CACHE` in `public/sw.js`**, or returning visitors keep the
  old one for up to a day.
- **Share image:** `public/img/og.jpg` (1200 x 630) is used for every page.

## Before launch: decisions and work for the business

These are not code bugs, but the site cannot go live without them.

1. **All content is invented.** The studio story, films, people, quotes, festival selections, address, phone number,
   email and KvK number in `src/data.js` are fictional and must be replaced with the real ones. Social links point at
   the bare Instagram, Vimeo and LinkedIn home pages.
2. **The enquiry form does not send anything.** It validates, then opens the visitor's own email app with a
   pre-filled message (`initForm` in `src/js/sections.js`). Many visitors have no email app set up. For a real business,
   connect it to a form service (Formspree, Netlify Forms, Basin) or a small API, and add spam protection.
3. **Privacy and legal pages.** A Dutch business site needs a privacy statement (AVG/GDPR), and the footer should show
   the legal name, KvK and address that are real. The site sets no cookies and has no analytics today. If analytics are
   added, pick a cookieless tool (Plausible, Fathom, Simple Analytics) or add a consent banner.
4. **Language.** The site is English only (`lang="en"`). If Dutch is needed, that is a templating change in
   `gen.mjs` (one data file per language and a language switch).
5. **Domain and hosting.** Point the domain at the host, then change `SITE_URL` (see above). GitHub Pages cannot set
   cache headers, which is why `public/sw.js` exists; on Netlify, Vercel or Cloudflare Pages, long cache headers on
   `/img/` and `/assets/` would replace it.
6. **Licences.** Archivo and IBM Plex Mono are under the SIL Open Font License, GSAP is free under its standard
   licence, Lenis is MIT, Phosphor icons are MIT. The repository itself has no licence file; add one if it should.

## Known debts (worth doing, not urgent)

- `scripts/gen.mjs` is one 1,100-line file of template strings. Splitting it per page, or moving to a small static
  site generator (Astro, Eleventy), would make layout changes safer.
- `v3.css` overrides parts of `main.css`. Some rules for the same element live in both files; search both before
  changing a component. The comment at the top of `main.css` still says buttons are pills: they now have 8px corners.
- No unit tests, linter or formatter. `npm run check` and the CI build catch broken pages and links only.
- The repository is about 100 MB because the full-size photo masters and every built size are committed. Moving
  `photos/masters/` to Git LFS or shared storage would make clones much faster.
- Two contrast issues found by axe (WCAG AA): inactive film-page chapter links (`#8299B1` on the page colour,
  2.8:1) and body text on the second and third studio stack cards (3.7 to 4.4:1).

## Do not undo

These were tuned on purpose, after measuring:

- The grain is a baked static tile in the backgrounds, not a fixed overlay, and the moving cloud layers use baked
  tiles with no CSS masks. Overlays and masks on moving layers were the main cause of lag.
- Never animate `font-stretch` or inherited CSS variables on large or many-letter text; use transforms.
- The hero title is two copies (solid behind the camera, outline in front) that share letter state through
  `data-react-mirror`. Do not give them separate state.
- Photo loading order in `src/js/images.js` (first screen first, others held until it settles, capped at 2x).
- Lenis runs first in GSAP's ticker, and the browser's own scroll event is swallowed while Lenis glides, so
  ScrollTrigger updates once per frame on a clean layout. Anything else that follows the scroll uses
  `smooth.onScroll(fn)`, not a raw `scroll` listener.
- GSAP uses `force3D: 'auto'`. With `true`, every word, letter and card it ever moved kept its own GPU layer.
- Do not set animated custom properties on a parent whose children read them (it restyles the whole subtree each
  frame). The dark zone fades two opacity layers (`.dz-night`, `.dz-tex`) and flips its text colours once at the half
  way point; the footer aperture writes `clip-path` directly; the footer dots and title pan write to one element.
- Letters (`.rc`, `.wm-ch`) only carry a transform while lit (`is-p` class): resting identity transforms on a few
  hundred letters cost several ms per frame in layer work.
- The nav colour comes from section edges measured on refresh, never from hit-testing or computed style per frame.
- Measuring: `scripts/perf/scroll.cjs` (frame times per section at 4x CPU throttle, desktop and phone) and
  `scripts/perf/slow.cjs` (first screen on a 2 Mbps, 150 ms link; serve `dist` with `scripts/perf/serve-gzip.cjs`).
  Both need Playwright. The cloud test machine is noisy: compare several interleaved runs, not one.
  `scripts/perf/reveal-time.cjs` measures how long a photo takes to be fully shown once it enters the screen.
- Photo reveals run at twice the speed of text reveals (`PHOTO_SPEED` in `reveal.js`; the halftone, fade, swap and
  hover-preview timings in the CSS and `sections.js` follow the same rule). Keep new photo reveals at half the duration
  of their text counterpart.
- Do not end tweens with GSAP `clearProps: 'transform'` on many elements: it re-reads the computed style of each one as
  it finishes. Use `unset()` from `env.js`, once, in the tween's `onComplete`.
- `src/js/quality.js` steps a struggling device down to "lite" for the visit (no halftone print-in). It is tuned on a
  software renderer, which already trips it at normal CPU speed; if real laptops lose the print-in too often, raise
  the 24 ms threshold rather than removing the watcher. Clear `hl-lite` from session storage to test the full effects.
- Pins use `anticipatePin: 0` with a mouse (Lenis) and `1` on touch; with Lenis, pinning early made sections hop.
