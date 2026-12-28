import { createOrb } from './orb.js';
const $ = (id) => document.getElementById(id), root = document.documentElement;
const light = () => root.dataset.theme === 'light';

// ── The spring ──
const canvas = $('orb');
let orb = null, app = null;
try { orb = createOrb(canvas, { light: light() }); } catch (e) { console.warn(e); }
if (!orb) { canvas.hidden = true; $('still').hidden = false; }

// ── Weather and hour ── the light page is day and the dark page night, so "Night" is the clear sky on the dark one.
const picks = [...document.querySelectorAll('.pick button')];
let sky = 'clear';
const now = () => (sky === 'clear' && !light() ? 'night' : sky);
const paint = () => {
  document.querySelector('meta[name=theme-color]').content = light() ? '#ffffff' : '#0d1216';
  picks.forEach((x) => x.setAttribute('aria-pressed', x.dataset.w === now()));
  orb?.theme(light()); orb?.set(now()); app?.setSky(now(), !light());
};
const theme = (t) => { root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} };
picks.forEach((b) => b.addEventListener('click', () => {
  const w = b.dataset.w; sky = w === 'night' ? 'clear' : w;
  if (w === 'night') theme('dark'); else if (w === 'clear') theme('light');
  paint();
}));
$('theme').addEventListener('click', () => { theme(light() ? 'dark' : 'light'); paint(); });
paint();

// ── The app's own screens and sky (ui/ → app-ui/) ── after the page itself has shown.
import('./app-ui/ui.js').then((m) => { app = m; m.mount(now(), !light()); }).catch((e) => console.warn(e));

// ── Nav glass (from jiyupark.com): the rim bends what is behind it. Chromium only; elsewhere it stays a plain blur. ──
function lensMap(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'), map = ctx.createImageData(w, h), r = h / 2, rim = Math.min(18, r);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = x + .5 - Math.min(Math.max(x + .5, r), w - r), dy = y + .5 - r, d = Math.hypot(dx, dy) || 1;
    const push = (Math.min(Math.max((d - r + rim) / rim, 0), 1) ** 2 * 127) / d;
    map.data.set([128 - dx * push, 128 - dy * push, 128, 255], (y * w + x) * 4);
  }
  ctx.putImageData(map, 0, 0); return c.toDataURL();
}
const nav = document.querySelector('.page-nav');
if ('userAgentData' in navigator) {
  const watch = new ResizeObserver((list) => {
    for (const { target } of list) {
      const w = target.offsetWidth, h = target.offsetHeight, img = nav.querySelector(`#lens-${target.dataset.lens} feImage`);
      if (w && h) { img.setAttribute('width', w); img.setAttribute('height', h); img.setAttribute('href', lensMap(w, h)); }
    }
    nav.dataset.refract = '';
  });
  nav.querySelectorAll('[data-lens]').forEach((el) => watch.observe(el, { box: 'border-box' }));
}
