// Section-specific scenes. Each init checks for its markup and returns early when the page does not have it.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { reduced, finePointer, desktop, $, $$, trapFocus, unset } from './env.js';
import { parkPhotos } from './images.js';

// Pins engage exactly at their start where Lenis drives the scroll (mouse and trackpad): it moves the page and
// ScrollTrigger in the same frame, so pinning early only made the section hop a few px. Touch scrolling runs off the
// main thread, where pinning a little early still hides the one-frame lag.
const PIN_EARLY = finePointer ? 0 : 1;

const refreshSoon = (() => { let t; return () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 950); }; })();

// Rolling digits: each column slides to its digit.
function odometer(el) {
  const build = (s) => {
    el.innerHTML = [...s].map(() => `<span class="odo-col">${'0123456789'.split('').map((d) => `<span>${d}</span>`).join('')}</span>`).join('');
  };
  let cur = el.textContent.trim();
  build(cur);
  const set = (v) => {
    v = String(v);
    if (v.length !== el.children.length) build(v);
    [...v].forEach((d, i) => { el.children[i].style.transform = `translateY(${-Number(d)}em)`; });
    cur = v;
  };
  el.setAttribute('aria-hidden', 'true');
  set(cur);
  return { set, get: () => cur };
}

// ---------- home: pinned horizontal film strip ----------
export function initReelStrip() {
  const sec = $('[data-reel]');
  if (!sec) return;
  const track = $('[data-reel-track]', sec), bar = $('[data-reel-bar]', sec);
  const cards = $$('.reel-card', track);
  const odo = odometer($('[data-odo]', sec));
  const mm = gsap.matchMedia();
  mm.add({ big: '(min-width: 901px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
    if (!ctx.conditions.big || !ctx.conditions.motion) {
      // phones and reduced motion: native swipe, year follows the card nearest the centre
      const vp = $('.reel-viewport', sec);
      const onScroll = () => {
        const mid = vp.scrollLeft + vp.clientWidth / 2;
        let best = cards[0], bd = Infinity;
        cards.forEach((c) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = c; } });
        odo.set(best.dataset.year);
      };
      vp.addEventListener('scroll', onScroll, { passive: true });
      return () => vp.removeEventListener('scroll', onScroll);
    }
    let centres = [];
    const measure = () => { centres = cards.map((c) => c.offsetLeft + c.offsetWidth / 2); };
    const setters = cards.map((c) => ({ s: gsap.quickSetter(c.querySelector('.reel-link'), 'scale'), o: gsap.quickSetter(c.querySelector('.reel-link'), 'opacity'), y: gsap.quickSetter(c, 'y', 'px'), z: parseFloat(c.dataset.z) || 0 }));
    const dist = () => track.scrollWidth - innerWidth;
    const tw = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: sec, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, anticipatePin: PIN_EARLY, invalidateOnRefresh: true,
        onRefresh: measure,
        onUpdate: (self) => {
          bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
          const x = gsap.getProperty(track, 'x');
          let best = 0, bd = Infinity;
          centres.forEach((c, i) => {
            const d = Math.abs(c + x - innerWidth / 2);
            if (d < bd) { bd = d; best = i; }
            const k = Math.min(1, d / innerWidth);
            setters[i].s(1 - k * 0.08); setters[i].o(1 - k * 0.35);
            // each card drifts up or down at its own rate as the strip slides, so the row feels layered
            setters[i].y(((c + x - innerWidth / 2) / innerWidth) * setters[i].z * 60);
          });
          if (cards[best].dataset.year !== odo.get()) odo.set(cards[best].dataset.year);
        },
      },
    });
    measure();
    return () => tw.kill();
  });
}

// ---------- home: a still grows from between two words to full screen ----------
export function initGrow() {
  const sec = $('[data-grow]');
  if (!sec) return;
  const stage = $('.grow-stage', sec), frame = $('[data-grow-frame]', sec), cap = $('[data-grow-cap]', sec);
  const words = $$('.grow-word', sec);
  if (reduced) {
    gsap.set(frame, { clipPath: 'inset(7% 4% 7% 4% round 14px)' }); gsap.set('.grow-shade', { opacity: 1 }); gsap.set(words, { autoAlpha: 0 });
    return;
  }
  gsap.set(cap, { autoAlpha: 0, y: 40 });
  const mobile = innerWidth < 901;
  gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: mobile ? '+=140%' : '+=220%', pin: true, scrub: 0.8, anticipatePin: PIN_EARLY } })
    .fromTo(frame, { clipPath: mobile ? 'inset(30% 20% 30% 20% round 14px)' : 'inset(34% 39% 34% 39% round 14px)' }, { clipPath: mobile ? 'inset(6% 4% 6% 4% round 14px)' : 'inset(7% 4% 7% 4% round 14px)', ease: 'power2.in', duration: 1 }, 0)
    .fromTo('.grow-img', { scale: 1.3 }, { scale: 1, ease: 'none', duration: 1 }, 0)
    .to(words[0], { xPercent: -60, autoAlpha: 0, ease: 'power2.in', duration: 0.7 }, 0)
    .to(words[1], { xPercent: 60, autoAlpha: 0, ease: 'power2.in', duration: 0.7 }, 0)
    .to('.grow-shade', { opacity: 1, duration: 0.35 }, 0.7)
    .to(cap, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.85)
    .to({}, { duration: 0.2 });
}

// ---------- accordions ----------
export function initAccordions() {
  $$('[data-acc]').forEach((group) => {
    const row = group.dataset.acc === 'row';
    const panels = $$('[data-acc-panel]', group);
    const open = (p, on) => {
      p.classList.toggle('is-open', on);
      $('.acc-head', p).setAttribute('aria-expanded', String(on));
    };
    panels.forEach((p) => {
      const head = $('.acc-head', p);
      head.addEventListener('click', () => {
        const on = !p.classList.contains('is-open');
        if (row && !on) return; // the row always keeps one panel open
        panels.forEach((q) => q !== p && open(q, false));
        open(p, on);
        refreshSoon();
      });
      if (row && finePointer && desktop.matches) {
        p.addEventListener('pointerenter', () => { panels.forEach((q) => open(q, q === p)); });
      }
    });
  });
}

// ---------- velocity marquee ----------
export function initMarquee() {
  const tr = $('[data-marquee]');
  if (!tr || reduced) return;
  let w = 0, x = 0, vel = 0, dir = 1, hover = 1, visible = false;
  const measure = () => { w = tr.firstElementChild.offsetWidth; };
  measure();
  addEventListener('resize', measure, { passive: true });
  const set = gsap.quickSetter(tr, 'x', 'px');
  const skew = gsap.quickSetter(tr, 'skewX', 'deg');
  ScrollTrigger.create({ trigger: tr, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; }, onUpdate: (s) => { vel = s.getVelocity(); if (vel) dir = vel > 0 ? 1 : -1; } });
  tr.addEventListener('pointerenter', () => gsap.to({ v: hover }, { v: 0.2, duration: 0.6, onUpdate() { hover = this.targets()[0].v; } }));
  tr.addEventListener('pointerleave', () => gsap.to({ v: hover }, { v: 1, duration: 0.6, onUpdate() { hover = this.targets()[0].v; } }));
  let sk = 0;
  gsap.ticker.add((t, dt) => {
    if (!visible || !w) return;
    const speed = (0.06 + Math.min(Math.abs(vel) / 1800, 1.2)) * hover;
    x -= speed * dt * dir;
    if (x <= -w) x += w; if (x > 0) x -= w;
    set(x);
    sk += ((Math.max(-6, Math.min(6, vel / -300))) - sk) * 0.1;
    skew(sk.toFixed(2));
    vel *= 0.94;
  });
}

// ---------- quotes ----------
export function initQuotes() {
  const sec = $('[data-quotes]');
  if (!sec) return;
  // two quotes on show at a time: slot a (left, low) and slot b (right, high); arrows advance by one
  const qs = $$('[data-quote]', sec), imgs = $$('[data-quote-img]', sec);
  let i = 0;
  const place = () => qs.forEach((q, k) => { q.classList.toggle('is-a', k === i); q.classList.toggle('is-b', k === (i + 1) % qs.length); });
  place();
  const shown = () => qs.filter((q) => q.classList.contains('is-a') || q.classList.contains('is-b'));
  const show = (j, d) => {
    const old = imgs[i];
    i = j;
    if (reduced) { place(); if (!imgs.length) return; imgs.forEach((m, k) => m.classList.toggle('is-on', k === i)); return; }
    const vis = shown();
    gsap.to(vis, { y: -24 * d, autoAlpha: 0, duration: 0.4, ease: 'power2.in', stagger: 0.05, onComplete: () => {
      gsap.set(vis, { clearProps: 'all' });
      place();
      gsap.fromTo(shown(), { y: 36 * d, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.09, ease: 'expo.out' });
    } });
    if (!imgs.length) return;
    old.classList.remove('is-on'); imgs[i].classList.add('is-on');
    gsap.fromTo(imgs[i], { clipPath: d > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: 'power4.inOut' });
    gsap.fromTo(imgs[i].querySelector('.ph'), { scale: 1.25 }, { scale: 1, duration: 0.7, ease: 'expo.out' });
  };
  $('[data-quote-next]', sec).addEventListener('click', () => show((i + 1) % qs.length, 1));
  $('[data-quote-prev]', sec).addEventListener('click', () => show((i - 1 + qs.length) % qs.length, -1));
}

// ---------- home: discipline list swaps a picture and a line of text on hover or focus ----------
export function initFit() {
  const sec = $('[data-fit-sec]');
  if (!sec) return;
  const rows = $$('.fit-row', sec), imgs = $$('[data-fit-img]', sec), texts = $$('[data-fit-text]', sec);
  let cur = 0;
  const on = (k) => {
    if (k === cur) return;
    cur = k;
    rows.forEach((r, m) => r.classList.toggle('is-on', m === k));
    texts.forEach((t, m) => t.classList.toggle('is-on', m === k));
    imgs.forEach((im, m) => im.classList.toggle('is-on', m === k));
    imgs[k].parentNode.appendChild(imgs[k]);
  };
  rows.forEach((r, k) => { r.addEventListener('pointerenter', () => on(k)); r.addEventListener('focus', () => on(k)); });
}

// ---------- floating preview that trails the pointer over a list ----------
function floatPreview(container, floatEl, rows, getPh) {
  if (!finePointer || !floatEl || innerWidth < 1024) return;
  const slots = rows.map((r) => { const d = document.createElement('div'); const ph = getPh(r); if (ph) d.appendChild(ph.cloneNode(true)); floatEl.appendChild(d); return d; });
  parkPhotos(floatEl, container); // previews only load once the visitor reaches for them, or the page is quiet
  const xTo = gsap.quickTo(floatEl, 'x', { duration: 0.7, ease: 'power3.out' });
  const yTo = gsap.quickTo(floatEl, 'y', { duration: 0.7, ease: 'power3.out' });
  const rTo = gsap.quickTo(floatEl, 'rotation', { duration: 0.9, ease: 'power3.out' });
  let lx = 0;
  gsap.set(floatEl, { xPercent: -50, yPercent: -50, scale: 1 });
  container.addEventListener('pointermove', (e) => { xTo(e.clientX + 40); yTo(e.clientY); rTo(Math.max(-10, Math.min(10, (e.clientX - lx) * 0.6))); lx = e.clientX; }, { passive: true });
  rows.forEach((r, k) => {
    r.addEventListener('pointerenter', () => { if (container.dataset.float === 'off') return; floatEl.classList.add('is-on'); slots.forEach((s, m) => s.classList.toggle('is-on', m === k)); });
  });
  container.addEventListener('pointerleave', () => { floatEl.classList.remove('is-on'); slots.forEach((s) => s.classList.remove('is-on')); });
}
export function initHoverList() {
  const list = $('[data-hoverlist]');
  if (list) floatPreview(list, $('[data-hl-float]'), $$('.hl-row', list), (r) => $('.hl-img .ph', r));
}

// ---------- work index: filter chips and grid/list switch with Flip ----------
export function initWork() {
  const grid = $('[data-work]');
  if (!grid) return;
  const cards = $$('.wk-card', grid), empty = $('[data-work-empty]');
  const flip = (change) => {
    const state = Flip.getState(cards);
    change();
    if (reduced) { refreshSoon(); return; }
    Flip.from(state, {
      duration: 0.9, ease: 'power3.inOut', absolute: true, nested: true, stagger: 0.03,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'expo.out' }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.9, duration: 0.4 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  };
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.filter;
    $$('[data-filter]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    flip(() => {
      let shown = 0;
      cards.forEach((c) => { const on = k === 'All' || c.dataset.kind === k; c.classList.toggle('is-out', !on); shown += on; });
      empty.hidden = shown > 0;
    });
  }));
  $$('[data-view]').forEach((b) => b.addEventListener('click', () => {
    const list = b.dataset.view === 'list';
    if (grid.classList.contains('is-list') === list) return;
    $$('[data-view]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    flip(() => { grid.classList.toggle('is-list', list); grid.dataset.float = list ? 'on' : 'off'; });
  }));
  grid.dataset.float = 'off';
  // a link such as work.html#documentary arrives with that filter already chosen
  const map = { features: 'Feature', documentary: 'Documentary', series: 'Series', commissions: 'Commission', shorts: 'Short' };
  const pre = map[location.hash.slice(1).toLowerCase()];
  const chip = pre && $(`[data-filter="${pre}"]`);
  if (chip) chip.click();
  floatPreview(grid, $('[data-wk-float]'), cards, (c) => $('.ph', c));
}

// ---------- film page: milestones line, lightbox ----------
export function initMilestones() { /* milestones now reveal through data-r */ }

// ---------- film page: sticky section nav with scroll spy and a reading-progress line ----------
export function initSubnav(smooth) {
  const nav = $('[data-subnav]');
  if (!nav) return;
  const links = $$('a', nav), fill = $('[data-subnav-fill]', nav);
  links.forEach((a) => a.addEventListener('click', (e) => {
    const t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    if (smooth.lenis) smooth.lenis.scrollTo(t, { offset: -70, duration: 1.2, easing: (x) => 1 - Math.pow(1 - x, 4) });
    else t.scrollIntoView();
  }));
  const sheet = nav.parentElement;
  ScrollTrigger.create({ trigger: sheet, start: 'top top', end: 'bottom bottom', onUpdate: (s) => gsap.set(fill, { scaleX: s.progress }) });
  links.forEach((a) => {
    const t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    ScrollTrigger.create({ trigger: t, start: 'top 40%', end: 'bottom 40%', onToggle: (s) => { if (s.isActive) links.forEach((l) => l.classList.toggle('is-on', l === a)); } });
  });
}

// ---------- film page: stills carousel (arrows, keys, drag) ----------
export function initCarousel() {
  const c = $('[data-carousel]');
  if (!c) return;
  const view = $('[data-cr-view]', c), track = $('[data-cr-track]', c), slides = $$('.cr-slide', c), n = $('[data-cr-n]', c);
  let i = 0, x = 0;
  const max = () => Math.max(0, track.scrollWidth - view.clientWidth + parseFloat(getComputedStyle(view).paddingLeft) * 2);
  const xTo = reduced ? (v) => gsap.set(track, { x: v }) : gsap.quickTo(track, 'x', { duration: 1, ease: 'expo.out' });
  const pad = (v) => String(v).padStart(2, '0');
  const go = (j) => {
    i = Math.max(0, Math.min(slides.length - 1, j));
    x = -Math.min(slides[i].offsetLeft, max());
    xTo(x);
    slides.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.classList.toggle('is-near', k > i && slides[k].offsetLeft + x < view.clientWidth); });
    n.textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
  };
  $('[data-cr-next]', c).addEventListener('click', () => go(i + 1));
  $('[data-cr-prev]', c).addEventListener('click', () => go(i - 1));
  c.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
  // drag: follow the pointer, then settle on the nearest slide
  let down = null, moved = false;
  view.addEventListener('pointerdown', (e) => { down = { x: e.clientX, start: x }; moved = false; });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 6) moved = true;
    if (moved) gsap.set(track, { x: Math.max(-max() - 80, Math.min(80, down.start + dx)) });
  }, { passive: true });
  addEventListener('pointerup', () => {
    if (!down) return;
    if (moved) {
      const cur = gsap.getProperty(track, 'x');
      let best = 0, d = Infinity;
      slides.forEach((s, k) => { const dd = Math.abs(-s.offsetLeft - cur); if (dd < d) { d = dd; best = k; } });
      go(best);
    }
    down = null;
  });
  view.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);
  addEventListener('resize', () => go(i));
  go(0);
}

function modal(box, { onOpen, onClose }, smooth) {
  let release = null;
  const close = () => {
    if (box.hidden) return;
    const done = () => { box.hidden = true; smooth.start(); release && release(); release = null; onClose && onClose(); };
    if (reduced) done(); else gsap.to(box, { autoAlpha: 0, duration: 0.35, onComplete: () => { gsap.set(box, { clearProps: 'all' }); done(); } });
  };
  const open = (...a) => {
    box.hidden = false; smooth.stop();
    onOpen && onOpen(...a);
    if (!reduced) gsap.from(box, { autoAlpha: 0, duration: 0.4 });
    release = trapFocus(box, close);
  };
  $$('[data-lb-close], [data-reel-close]', box).forEach((b) => b.addEventListener('click', close));
  return { open, close };
}

export function initLightbox(smooth) {
  const lb = $('[data-lb]');
  if (!lb) return;
  const btns = $$('[data-lightbox]'), stage = $('[data-lb-stage]', lb), n = $('[data-lb-n]', lb);
  let i = 0;
  const show = (j, d = 0) => {
    i = (j + btns.length) % btns.length;
    const ph = $('.ph', btns[i]).cloneNode(true);
    ph.style.filter = 'none'; ph.style.transform = 'none';
    stage.replaceChildren(ph);
    n.textContent = `${i + 1} of ${btns.length}`;
    if (!reduced) {
      gsap.fromTo(ph, { clipPath: d > 0 ? 'inset(0% 0% 0% 100%)' : d < 0 ? 'inset(0% 100% 0% 0%)' : 'inset(10% 10% 10% 10%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45, ease: 'power4.inOut' });
      gsap.fromTo(ph, { scale: 1.12 }, { scale: 1, duration: 0.6, ease: 'expo.out' });
    }
  };
  const m = modal(lb, { onOpen: (j) => show(j) }, smooth);
  btns.forEach((b, j) => b.addEventListener('click', () => m.open(j)));
  $('[data-lb-next]', lb).addEventListener('click', () => show(i + 1, 1));
  $('[data-lb-prev]', lb).addEventListener('click', () => show(i - 1, -1));
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(i + 1, 1); if (e.key === 'ArrowLeft') show(i - 1, -1); });
}

export function initShowreel(smooth) {
  const box = $('[data-reel-modal]');
  if (!box) return;
  const m = modal(box, {}, smooth);
  $$('[data-reel-open]').forEach((b) => b.addEventListener('click', () => m.open()));
}

// ---------- studio: pinned history with rolling year, sticky process stack ----------
export function initTimeline() {
  const sec = $('[data-timeline]');
  if (!sec) return;
  const items = $$('[data-tl-item]', sec), bar = $('[data-tl-bar]', sec);
  const odo = odometer($('[data-tl-odo]', sec));
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    let cur = 0;
    const st = ScrollTrigger.create({
      trigger: $('.tl-pin', sec), start: 'top top', end: () => `+=${items.length * innerHeight * 0.55}`, pin: true, scrub: true, anticipatePin: PIN_EARLY,
      onUpdate: (s) => {
        bar.style.transform = `scaleX(${s.progress.toFixed(4)})`;
        const j = Math.min(items.length - 1, Math.floor(s.progress * items.length));
        if (j === cur) return;
        items.forEach((it, k) => { it.classList.toggle('is-on', k === j); it.classList.toggle('is-past', k < j); });
        odo.set(items[j].dataset.year);
        cur = j;
      },
    });
    return () => st.kill();
  });
}

export function initStack() {
  const cards = $$('[data-stack-card]');
  if (cards.length < 2 || reduced) return;
  cards.forEach((c, i) => {
    if (i === cards.length - 1) return;
    gsap.to($('.stack-in', c), { scale: 0.9, '--veil': 0.75, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 15%', scrub: true } });
  });
}

// ---------- contact form: validation, then hand the message to the visitor's email app ----------
export function initForm() {
  const form = $('[data-form]');
  if (!form) return;
  const body = $('[data-form-body]', form), done = $('[data-form-done]', form);
  const rules = {
    name: (v) => (v.trim() ? '' : 'Enter your name so we know who to reply to.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.'),
    message: (v) => (v.trim().length >= 10 ? '' : 'Tell us in a few lines what your film is about.'),
  };
  const check = (input) => {
    const msg = rules[input.name](input.value);
    const err = $(`#${input.id}-err`);
    err.textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  };
  Object.keys(rules).forEach((k) => { const el = form.elements[k]; el.addEventListener('blur', () => el.value && check(el)); el.addEventListener('input', () => el.getAttribute('aria-invalid') === 'true' && check(el)); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).map((k) => form.elements[k]).filter((el) => !check(el));
    if (bad.length) {
      bad[0].focus();
      bad.forEach((el) => { el.classList.remove('is-shake'); void el.offsetWidth; el.classList.add('is-shake'); });
      return;
    }
    const f = form.elements;
    const subject = `Enquiry: ${f.type.value}`;
    const text = `${f.message.value}\n\n${f.name.value}\n${f.email.value}`;
    window.location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    body.hidden = true; done.hidden = false; done.focus();
    if (!reduced) gsap.from(done.children, { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out' });
  });
  $('[data-form-reset]', form).addEventListener('click', () => { form.reset(); done.hidden = true; body.hidden = false; form.elements.name.focus(); });
}

// ---------- footer: self-fitting wordmark whose letters lift toward the pointer ----------
export function initFooter() {
  const wm = $('[data-wordmark]');
  if (!wm) return;
  const inner = $('.wm-in', wm), chars = $$('.wm-ch', wm);
  const fit = () => {
    inner.style.fontSize = '20vw';
    const target = wm.clientWidth * 0.995, cur = inner.getBoundingClientRect().width;
    if (cur) inner.style.fontSize = `${(parseFloat(getComputedStyle(inner).fontSize) * target) / cur}px`;
  };
  fit();
  new ResizeObserver(fit).observe(wm);
  if (!reduced) {
    gsap.set(chars, { yPercent: 105 });
    ScrollTrigger.create({ trigger: wm, start: 'top 95%', once: true, onEnter: () => gsap.to(chars, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.04, onComplete: () => unset(chars, ['transform']) }) });
  }
  if (finePointer && !reduced) {
    const state = chars.map(() => 0);
    let px = -9999, on = false, raf = 0;
    const loop = () => {
      const r = wm.getBoundingClientRect();
      let busy = false;
      const mids = chars.map((c) => { const b = c.getBoundingClientRect(); return b.left + b.width / 2; }); // all reads before any write
      chars.forEach((c, i) => {
        const d = Math.abs(mids[i] - px) / (r.width * 0.16);
        const t = on ? Math.max(0, 1 - d) : 0;
        const v = state[i] + (t - state[i]) * 0.14;
        if (Math.abs(v - state[i]) > 0.002) { state[i] = v; c.style.setProperty('--p', v.toFixed(3)); c.classList.add('is-p'); busy = true; }
        else if (state[i] && !t) { state[i] = 0; c.style.setProperty('--p', '0'); c.classList.remove('is-p'); } // settled: drop the transform
      });
      raf = busy || on ? requestAnimationFrame(loop) : 0;
    };
    wm.parentElement.addEventListener('pointermove', (e) => { px = e.clientX; on = true; if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
    wm.parentElement.addEventListener('pointerleave', () => { on = false; if (!raf) raf = requestAnimationFrame(loop); });
  }
}
