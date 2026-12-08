// Nav: colour follows the section under it, hides on fast scroll down, returns on scroll up. Mobile menu opens as a circle.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, trapFocus } from './env.js';

export function initNav(smooth) {
  const nav = $('[data-nav]');
  if (!nav) return;
  const sections = $$('[data-theme]').filter((s) => !s.closest('[data-theme] [data-theme]'));
  sections.forEach((s) => ScrollTrigger.create({
    trigger: s, start: 'top 36px', end: 'bottom 36px',
    onToggle: (self) => { if (self.isActive) nav.classList.toggle('on-light', s.dataset.theme === 'light'); },
  }));
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      if (y < 200 || self.direction === -1) nav.classList.remove('is-hidden');
      else if (self.getVelocity() > 400) nav.classList.add('is-hidden');
    },
  });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));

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
