# Havenlicht

Website for Havenlicht, an independent film studio in Rotterdam (fictional: every name, film and address is invented).

Static multi-page site: Vite, GSAP (ScrollTrigger, Flip) and Lenis. All copy lives in `src/data.js`; `scripts/gen.mjs` turns it into real HTML pages (home, work index, eight film pages, studio, contact, 404) before Vite builds them.

## Run it

```bash
npm install
npm run dev      # local preview with hot reload
npm run build    # static site in dist/
npm run preview  # serve dist/ locally
```

## Deploy to GitHub Pages

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the site and publishes `dist/`. In the repository go to **Settings > Pages** and set **Source** to **GitHub Actions** once. All asset URLs are relative, so it works at `username.github.io/repo-name/` or on a custom domain.

## Add real photos

Every image is a tinted placeholder until a file with its slot name exists in `public/img/`. The full list of slots, with what each should show and its aspect ratio, is in `docs/IMAGE-SLOTS.md` (written on every build).

1. Save the photo as `public/img/<slot>.jpg` (or .webp, .avif, .png), for example `public/img/de-nachtpont-cover.jpg`.
   Every prompt for every picture on the site, the hero camera cut-out and the four background textures included, is in `docs/image-prompts.md`. Each prompt has a number, and the file name starts with it, for example `public/img/6-hero-sky.jpg`, so the files are easy to track; the build ignores the number, so plain names like `hero-sky.jpg` work too. Texture files named `tex-paper`, `tex-cloth`, `tex-reed` and `tex-night` replace the drawn textures automatically. `python3 scripts/make-prompts.py` rebuilds the prompt file after `node scripts/gen.mjs` has written `docs/image-uses.json`.
2. Run `npm run build` (or push; the workflow builds for you).

Two hero files are special: `hero-sky` replaces the drawn sky, and `hero-camera.png` (a transparent cut-out of a cinema camera, side view) replaces the drawn camera.

## Edit the content

Change text, films, team, prices or FAQ in `src/data.js`. Page layouts are in `scripts/gen.mjs`, styles in `src/styles/main.css` (design tokens at the top), motion in `src/js/`.

## Notes

- Fonts: Archivo (variable width and weight) and IBM Plex Mono, self-hosted.
- Motion respects `prefers-reduced-motion`; phones get native swipe instead of pinned horizontal scenes.
- The contact form validates in the browser, then opens the visitor's email app with the message filled in. GitHub Pages cannot receive form posts; swap in Formspree or similar if you want submissions stored.
