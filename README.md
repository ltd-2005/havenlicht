# Havenlicht

**Live site: https://ltd-2005.github.io/havenlicht/**

Website for Havenlicht, an independent film studio in Rotterdam (fictional: every name, film and address is invented).

Static multi-page site: Vite, GSAP (ScrollTrigger, Flip) and Lenis. Most copy lives in `src/data.js`; `scripts/gen.mjs` turns it into real HTML pages (home, work index, eight film pages, studio, contact, 404) before Vite builds them.

**Taking the site over? Start with [docs/HANDOVER.md](docs/HANDOVER.md)**: how it is built, where to edit what, and what has to happen before launch.

## Run it

Needs Node 20.19 or newer (`.nvmrc` pins 22).

```bash
npm install
npm run dev      # local preview with hot reload
npm run build    # static site in dist/
npm run check    # broken links, titles, descriptions, alt text and photos in dist/
npm run preview  # serve dist/ locally
```

Every pull request is built and checked by `.github/workflows/ci.yml`.

## Deploy to GitHub Pages

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the site and publishes `dist/`. In the repository go to **Settings > Pages** and set **Source** to **GitHub Actions** once. All asset URLs are relative, so it works at `username.github.io/repo-name/` or on a custom domain. Set `SITE_URL` in the workflow to the site's public address: it is used for share cards, canonical links, `sitemap.xml`, `robots.txt` and the 404 page.

## Add real photos

All photos are in place now (see the next section). The original placeholder system still works: an image is a tinted placeholder until a file with its slot name exists in `public/img/`. The full list of slots, with what each should show and its aspect ratio, is in `docs/IMAGE-SLOTS.md` (written on every build).

1. Save the photo as `public/img/<slot>.jpg` (or .webp, .avif, .png), for example `public/img/de-nachtpont-cover.jpg`.
   Every prompt for every picture on the site, the hero camera cut-out and the four background textures included, is in `docs/image-prompts.md`. Each prompt has a number, and the file name starts with it, for example `public/img/6-hero-sky.jpg`, so the files are easy to track; the build ignores the number, so plain names like `hero-sky.jpg` work too. Texture files named `tex-paper`, `tex-cloth`, `tex-reed` and `tex-night` replace the drawn textures automatically. `python3 scripts/make-prompts.py` rebuilds the prompt file after `node scripts/gen.mjs` has written `docs/image-uses.json`.
2. Run `npm run build` (or push; the workflow builds for you).

Two hero files are special: `hero-sky` replaces the drawn sky, and `hero-camera.png` (a transparent cut-out of a cinema camera, side view) replaces the drawn camera.

### The real photos (December 2026)

The cleaned originals live in `photos/masters/`, named by prompt number (`12-silo-roof.jpg`). The Gemini corner mark was painted out with nearby texture (no crop), the hero camera is a transparent PNG cut-out, and the four textures tile without seams. `python3 scripts/make-photos.py [--force] [slot ...]` turns them into `public/img/photos/` (AVIF at 480/800/1200/1600/full width, WebP at 800 and full width, quality picked per photo by SSIM >= 0.97) and `public/img/photos.json`, which `gen.mjs` reads for sizes, tints and the tiny blurred preview. `src/js/images.js` starts every photo when it is within 2.5 screens and loads the rest in the background after the page has loaded, nearest first. To replace a photo, drop the new master in `photos/masters/` with the same name and run the script for that slot.

### How photos load (December 2026)

Photos on screen start first, at high priority. Everything else on the page waits for them (2.5 s at most), then loads
nearest first. The texture photos apply once the first screen is in (`html.tex`), and hover previews load when the
pointer reaches the list or the page is quiet. Sizes are capped at 2x sharpness, so a 3x phone gets the 2x file.
On a slow link the first pass is 1x and photos are sharpened afterwards (add `?slow` to the address to try it).
`public/sw.js` keeps photos in a cache for a day on GitHub Pages. **If you replace a photo under the same name, raise
the number in `CACHE` in `public/sw.js`**, or visitors who already have it see the old one for up to a day.

## Edit the content

Change text, films, team, prices or FAQ in `src/data.js`. Page layouts are in `scripts/gen.mjs`, styles in `src/styles/main.css` (design tokens at the top), motion in `src/js/`.

## Notes

- Fonts: Archivo (variable width and weight) and IBM Plex Mono, self-hosted.
- Motion respects `prefers-reduced-motion`; phones get native swipe instead of pinned horizontal scenes.
- The contact form validates in the browser, then opens the visitor's email app with the message filled in. GitHub Pages cannot receive form posts; swap in Formspree or similar if you want submissions stored.
