// One Stop Physiotherapy: page behaviour. Everything here enhances; the pages read fully without it.

const WA = '60124077401';
const wa = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

// ---------- menu ----------
(() => {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('menu');
  if (!toggle || !menu) return;
  const set = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) menu.querySelector('.menu-close')?.focus();
  };
  toggle.addEventListener('click', () => set(true));
  menu.querySelector('.menu-close')?.addEventListener('click', () => { set(false); toggle.focus(); });
  menu.addEventListener('click', (e) => { if (e.target === menu) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); toggle.focus(); } });
})();

// ---------- reveal once on entry ----------
(() => {
  // lists and tables that are not marked in the markup still arrive row by row
  document.querySelectorAll('.faq-list, .team, .entries, .prices, .big-list, .timeline, .articles, .gallery, .video-row, .grid-3, .grid-4, .quick-grid, .contact-cards').forEach((group) => {
    group.setAttribute('data-stagger', '');
    [...group.children].forEach((el) => el.setAttribute('data-reveal', ''));
  });
  const groups = document.querySelectorAll('[data-stagger]');
  groups.forEach((g) => g.querySelectorAll('[data-reveal]').forEach((el, i) => el.style.setProperty('--i', i)));
  const targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;
  if (!('IntersectionObserver' in window)) { targets.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  targets.forEach((el) => io.observe(el));
  window.addEventListener('load', () => setTimeout(() => {
    targets.forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('is-in'); });
  }, 2500));
})();

// ---------- open now (Malaysia time; open Saturday to Thursday, 9am to 6pm, closed Friday) ----------
(() => {
  const els = document.querySelectorAll('[data-open-status]');
  const rows = document.querySelectorAll('.hours tr[data-day]');
  if (!els.length && !rows.length) return;
  const now = new Date(Date.now() + 8 * 3600e3); // shift to UTC+8, then read UTC fields
  const day = now.getUTCDay(); // 0 Sunday … 5 Friday
  const mins = now.getUTCHours() * 60 + now.getUTCMinutes();
  const isOpenDay = (d) => d !== 5;
  const open = isOpenDay(day) && mins >= 540 && mins < 1080;
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  let text;
  if (open) text = 'Open now, until 6pm';
  else if (isOpenDay(day) && mins < 540) text = 'Closed now, opens 9am today';
  else {
    let next = (day + 1) % 7;
    while (!isOpenDay(next)) next = (next + 1) % 7;
    text = `Closed now, opens ${next === (day + 1) % 7 ? 'tomorrow' : names[next]} at 9am`;
  }
  els.forEach((el) => { el.textContent = text; el.classList.add('status'); el.classList.toggle('is-open', open); });
  rows.forEach((tr) => tr.classList.toggle('today', Number(tr.dataset.day) === day));
})();

// ---------- TikTok: load the player only when asked ----------
document.querySelectorAll('.tt[data-id] button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const box = btn.closest('.tt');
    const frame = document.createElement('iframe');
    frame.src = `https://www.tiktok.com/player/v1/${box.dataset.id}?autoplay=1&rel=0`;
    frame.title = btn.querySelector('.cap')?.textContent || 'TikTok video';
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.loading = 'lazy';
    box.replaceChildren(frame);
  });
});

// ---------- TikTok: the live feed, loaded shortly before it is reached ----------
(() => {
  const feed = document.querySelector('[data-tt-feed]');
  if (!feed) return;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const s = document.createElement('script');
    s.src = 'https://www.tiktok.com/embed.js';
    s.async = true;
    document.body.append(s); // if it is blocked, the "Watch on TikTok" button stays
  }, { rootMargin: '500px' });
  io.observe(feed);
})();

// ---------- hero: one typed line that settles on its last phrase, and plays again whenever you scroll back up to it ----------
(() => {
  const el = document.querySelector('[data-typer]');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const phrases = el.dataset.typer.split('|');
  const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
  let run = 0; // a newer run stops the older one
  const play = async () => {
    run += 1;
    const me = run;
    const show = async (text, ms) => { if (me === run) { el.textContent = text; await wait(ms); } };
    el.classList.add('is-typing');
    el.textContent = '';
    for (const [n, phrase] of phrases.entries()) {
      for (let i = 1; i <= phrase.length && me === run; i += 1) await show(phrase.slice(0, i), 55);
      if (me !== run) return;
      if (n === phrases.length - 1) break;
      await wait(1300);
      for (let i = phrase.length - 1; i >= 0 && me === run; i -= 1) await show(phrase.slice(0, i), 28);
      await wait(200);
    }
    await wait(2400);
    if (me === run) el.classList.remove('is-typing');
  };
  play();

  // replay after scrolling down a little and coming back, even if the line never left the screen
  const line = el.closest('.typer');
  let top = scrollY, peak = scrollY; // highest and lowest points reached since the last run
  addEventListener('scroll', () => {
    const y = scrollY;
    top = Math.min(top, y);
    peak = Math.max(peak, y);
    if (peak - top < 80 || peak - y < 60) return;
    if (line.getBoundingClientRect().top < 72) return; // still behind the sticky header
    top = y;
    peak = y;
    play();
  }, { passive: true });
})();

// ---------- how it works: the path fills as the steps scroll by ----------
(() => {
  const path = document.querySelector('[data-path]');
  if (!path || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const steps = [...path.children];
  const update = () => {
    const r = path.getBoundingClientRect();
    const stacked = steps[1].offsetTop > steps[0].offsetTop;
    const from = innerHeight * 0.85, travel = stacked ? r.height : innerHeight * 0.45;
    const p = Math.min(1, Math.max(0, (from - r.top) / travel));
    path.style.setProperty('--p', p);
    steps.forEach((li, i) => li.classList.toggle('is-on', p >= i / (steps.length - 1) - 0.02));
  };
  path.classList.add('is-live');
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();

// ---------- forms that open WhatsApp with the details filled in ----------
document.querySelectorAll('form[data-wa]').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const lines = [form.dataset.wa];
    for (const [k, v] of fd.entries()) if (String(v).trim()) lines.push(`${k}: ${v}`);
    window.open(wa(lines.join('\n')), '_blank', 'noopener');
  });
});
