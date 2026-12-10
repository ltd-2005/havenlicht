// Nav: colour follows the section under it, hides on fast scroll down, returns on scroll up. Mobile menu opens as a circle.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, trapFocus } from './env.js';

export function initNav(smooth) {
  const nav = $('[data-nav]');
  if (!nav) return;
  // Colour follows whatever section is under the nav right now, so jumps and pinned scenes never leave it wrong.
  // Inside the dark zone the colour flips once the zone is more than half way to night.
  let raf = 0, lastLight = null, lastProbe = 0, tid = 0;
  const probe = () => {
    raf = 0;
    lastProbe = performance.now();
    const hit = document.elementsFromPoint(innerWidth / 2, 36).find((e) => !nav.contains(e) && e.closest('[data-theme]') && !e.closest('.sbar, .follow'));
    const sec = hit && hit.closest('[data-theme]');
    if (!sec) return;
    const zone = sec.closest('[data-dark-zone]');
    const light = zone ? parseFloat(getComputedStyle(zone).getPropertyValue('--dk') || 0) < 0.5 : sec.dataset.theme === 'light';
    if (light !== lastLight) { lastLight = light; nav.classList.toggle('on-light', light); }
  };
  // The probe hit-tests and reads computed style, which forces layout, so it runs at most about 10 times a second.
  const queue = () => {
    if (raf || tid) return;
    const wait = 100 - (performance.now() - lastProbe);
    if (wait > 0) tid = setTimeout(() => { tid = 0; raf = requestAnimationFrame(probe); }, wait);
    else raf = requestAnimationFrame(probe);
  };
  ScrollTrigger.addEventListener('refresh', queue);
  queue();
  const hero = $('[data-hero], [data-film-hero]');
  let edge = 40, navScrolled = false, navHidden = false;
  const measure = () => { edge = hero ? hero.offsetHeight - 80 : 40; };
  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      // only touch the classes when the state really changes: this runs on every scroll frame
      const sc = y > edge;
      if (sc !== navScrolled) { navScrolled = sc; nav.classList.toggle('is-scrolled', sc); }
      queue();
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
