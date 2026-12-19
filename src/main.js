import './styles/main.css';
import './styles/v3.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { wait, reduced } from './js/env.js';
import { initSmooth } from './js/smooth.js';
import { initRoll, initMagnetic, initFollow, initTilt, initCard3D } from './js/pointer.js';
import { initReact } from './js/react.js';
import { initReveals } from './js/reveal.js';
import { initHero, initFilmHero } from './js/hero.js';
import { initNav } from './js/nav.js';
import { initTransitions, lift } from './js/transitions.js';
import * as S from './js/sections.js';
import * as C from './js/scenes.js';
import { runWelcome } from './js/welcome.js';
import * as E from './js/effects.js';
import { initPhotos } from './js/images.js';
import { startGovernor } from './js/quality.js';

gsap.registerPlugin(ScrollTrigger, Flip);
history.scrollRestoration = 'manual';

async function boot() {
  const smooth = initSmooth();
  initPhotos(); // start fetching photos during the welcome screen
  initRoll();
  initMagnetic();
  initFollow();
  initTransitions(smooth);
  const welcome = runWelcome(smooth);

  // Fonts change every measurement, so splitting and pinning wait for them (never more than 2.5 s).
  await Promise.race([document.fonts.ready, wait(2500)]);

  initReact();
  const heroIntro = initHero() || initFilmHero();
  initReveals();
  initTilt();
  initCard3D();
  initNav(smooth);
  S.initReelStrip();
  S.initGrow();
  S.initAccordions();
  C.initMarquees();
  C.initDarkZone();
  C.initCharts();
  C.initSilo();
  C.initCircuit();
  C.initMap();
  S.initQuotes();
  S.initFit();
  S.initHoverList();
  S.initWork();
  S.initMilestones();
  S.initSubnav(smooth);
  S.initCarousel();
  S.initLightbox(smooth);
  S.initShowreel(smooth);
  S.initTimeline();
  S.initStack();
  S.initForm();
  S.initFooter();
  C.initFootReveal();
  E.initHalftone();
  E.initFootDots();
  E.initCursorPan();
  E.initGhosts(smooth);
  E.initKinetic(smooth.lenis);
  E.initOffPause();

  // Triggers are refreshed in page order so pinned scenes push everything after them correctly.
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) smooth.to(t); } else scrollTo(0, 0);
  await welcome;
  lift(heroIntro);
  if (!reduced) setTimeout(startGovernor, 1500); // after the intro, so its one-off work is not counted
  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

boot();

// Photo cache worker (see public/sw.js). Only on the real site, only at the top level, never in a preview frame.
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.top === window && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => {
    const base = import.meta.url; // a variable, so the bundler leaves the path alone
    try { navigator.serviceWorker.register(new URL('../sw.js', base).href).catch(() => {}); } catch (e) { /* storage blocked */ }
  }, { once: true });
}
