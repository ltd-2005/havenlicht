import './styles/main.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { wait } from './js/env.js';
import { initSmooth } from './js/smooth.js';
import { initRoll, initMagnetic, initFollow, initTilt, initCard3D } from './js/pointer.js';
import { initReact } from './js/react.js';
import { initReveals } from './js/reveal.js';
import { initHero, initFilmHero } from './js/hero.js';
import { initNav } from './js/nav.js';
import { initTransitions, lift } from './js/transitions.js';
import * as S from './js/sections.js';
import { runWelcome } from './js/welcome.js';

gsap.registerPlugin(ScrollTrigger, Flip);
history.scrollRestoration = 'manual';

async function boot() {
  const smooth = initSmooth();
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
  S.initMarquee();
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

  ScrollTrigger.refresh();
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) smooth.to(t); } else scrollTo(0, 0);
  await welcome;
  lift(heroIntro);
  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

boot();
