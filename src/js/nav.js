// Nav: colour follows the section under it, hides on fast scroll down, returns on scroll up. Mobile menu opens as a circle.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, trapFocus } from './env.js';

export function initNav(smooth) {
  const nav = $('[data-nav]');
  if (!nav) return;
  // Colour follows whatever section is under the nav right now, so jumps and pinned scenes never leave it wrong.
  // Inside the dark zone the colour flips once the zone is more than half way to night.
  // Section edges are measured once per refresh (a pinned section counts by its pin spacer), so each scroll frame
  // only compares numbers: no hit-testing and no computed-style reads, which used to force a layout 10 times a second.
  let ranges = [], lastLight = null;
  const measureRanges = () => {
    const y = scrollY;
    ranges = $$('[data-theme]').filter((el) => !nav.contains(el) && !el.closest('.sbar, .follow, .menu, .curtain')).map((el) => {
      const r = (el.closest('.pin-spacer') || el).getBoundingClientRect();
      return { el, top: r.top + y, bottom: r.bottom + y, zone: el.closest('[data-dark-zone]') };
    });
  };
  const probe = (y = scrollY) => {
    const at = y + 36;
    let sec = null;
    for (const r of ranges) if (at >= r.top && at < r.bottom) sec = r; // the last match is the innermost section
    if (!sec) return;
    const light = sec.zone ? (sec.zone._dk || 0) < 0.5 : sec.el.dataset.theme === 'light';
    if (light !== lastLight) { lastLight = light; nav.classList.toggle('on-light', light); }
  };
  ScrollTrigger.addEventListener('refresh', () => { measureRanges(); probe(); });
  measureRanges(); probe();
  const hero = $('[data-hero], [data-film-hero]');
  let edge = 40, navScrolled = false, navHidden = false;
  const measure = () => { edge = hero ? hero.offsetHeight - 80 : 40; };
  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      probe(y);
      // only touch the classes when the state really changes: this runs on every scroll frame
      const sc = y > edge;
      if (sc !== navScrolled) { navScrolled = sc; nav.classList.toggle('is-scrolled', sc); }
      if (y < 200 || self.direction === -1) { if (navHidden) { navHidden = false; nav.classList.remove('is-hidden'); } }
      else if (!navHidden && self.getVelocity() > 400) { navHidden = true; nav.classList.add('is-hidden'); }
    },
  });
  nav.addEventListener('focusin', () => { navHidden = false; nav.classList.remove('is-hidden'); });

  const burger = $('.nav-burger'), menu = $('#menu');
  let release = null;
  const close = () => {
    burger.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open');
    setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 800);
    smooth.start();
    release && release(); release = null;
  };
  burger.addEventListener('click', () => {
    if (burger.getAttribute('aria-expanded') === 'true') return close();
    menu.hidden = false;
    burger.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => menu.classList.add('is-open'));
    smooth.stop();
    release = trapFocus(nav.parentElement === menu.parentElement ? menu : menu, close);
    burger.focus();
  });
  // Keep the burger reachable: tab order inside the menu, burger stays clickable above it.
  nav.style.zIndex = 125;
}
