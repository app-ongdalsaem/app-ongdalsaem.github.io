import { createOrb } from './orb.js';
const $ = (id) => document.getElementById(id), root = document.documentElement;
const light = () => root.dataset.theme === 'light';

// ── Marble ──
const canvas = $('orb');
let orb = null;
try { orb = createOrb(canvas, { light: light() }); } catch (e) { console.warn(e); }
if (!orb) { canvas.hidden = true; $('still').hidden = false; }

// ── Weather ──
const picks = [...document.querySelectorAll('.pick button')];
const pick = (b) => {
  picks.forEach((x) => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('.hero, .weather').forEach((el) => { el.dataset.w = b.dataset.w; });
  $('sky').textContent = b.dataset.sky; $('hour').textContent = b.dataset.hour; $('dish').textContent = b.dataset.dish;
  $('temp').textContent = b.dataset.temp; $('pic').src = b.dataset.img;
  orb?.set(b.dataset.w);
};
picks.forEach((b) => { new Image().src = b.dataset.img; b.addEventListener('click', () => pick(b)); });
// After dark on the visitor's clock the page opens on the night. No location is asked for.
const hour = new Date().getHours();
if (hour >= 19 || hour < 6) pick(picks[3]);

// ── Theme ──
const paint = () => { document.querySelector('meta[name=theme-color]').content = light() ? '#ffffff' : '#0d1216'; orb?.theme(light()); };
$('theme').addEventListener('click', () => { root.dataset.theme = light() ? 'dark' : 'light'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} paint(); });
paint();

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
