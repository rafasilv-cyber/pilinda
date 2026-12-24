import { $, $$, moving } from '../core/env.js';

// Neve e poeira dourada num único canvas. Cada seção escolhe o clima com data-mood.
const MOODS = { snow: { snow: 1, dust: 0 }, dust: { snow: 0, dust: 1 }, film: { snow: 0, dust: 0.45 } };
let canvas, ctx, sprites, frame = 0, width = 0, height = 0, ratio = 1, wind = 0, lastScroll = 0, lastTime = 0;
let flakes = [];
let goal = MOODS.snow;
const sparks = [], level = { snow: 0, dust: 0 };

const sprite = (inner, outer) => {
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d'), fill = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  fill.addColorStop(0, inner);
  fill.addColorStop(0.3, outer);
  fill.addColorStop(1, outer.slice(0, 7) + '00');
  g.fillStyle = fill;
  g.fillRect(0, 0, 48, 48);
  return c;
};

const fit = () => {
  const mobile = innerWidth < 700;
  if (innerWidth === width && mobile && Math.abs(innerHeight - height) < 140) return; // barra do celular
  width = innerWidth;
  height = innerHeight;
  ratio = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.25);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  flakes = Array.from({ length: mobile ? 34 : 72 }, () => {
    const depth = Math.random() ** 2;
    return { x: Math.random() * width, y: Math.random() * height, depth, size: 3 + depth * 9, speed: 16 + depth * 46, phase: Math.random() * 6.3, sway: 8 + Math.random() * 18 };
  });
};

function drawFlakes(time, dt) {
  const push = Math.max(-14, Math.min(14, wind));
  for (const f of flakes) {
    // a neve cai; a poeira flutua devagar para cima
    f.y += (f.speed * level.snow - 9 * level.dust * (0.4 + f.depth)) * dt - push * f.depth * 0.5;
    if (f.y > height + 12) { f.y = -12; f.x = Math.random() * width; }
    else if (f.y < -14) { f.y = height + 10; f.x = Math.random() * width; }
    const x = f.x + Math.sin(time * 0.6 + f.phase) * f.sway;
    if (level.snow > 0.02) {
      ctx.globalAlpha = level.snow * (0.3 + f.depth * 0.6);
      ctx.drawImage(sprites.snow, x - f.size / 2, f.y - f.size / 2, f.size, f.size);
    }
    if (level.dust > 0.02 && f.phase < 3.4) {
      const s = 3 + f.depth * 5;
      ctx.globalAlpha = level.dust * (0.25 + 0.55 * Math.abs(Math.sin(time * 0.8 + f.phase * 3)));
      ctx.drawImage(sprites.gold, x - s / 2, f.y - s / 2, s, s);
    }
  }
}

function drawSparks(time, dt) {
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life -= dt / s.span;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    s.vx *= 1 - 1.6 * dt;
    s.vy = s.vy * (1 - 1.6 * dt) + s.gravity * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const size = s.size * (0.4 + s.life * 0.6);
    ctx.globalAlpha = Math.min(1, s.life * 2.2) * (0.65 + 0.35 * Math.sin(time * 16 + s.size * 9));
    ctx.drawImage(sprites.gold, s.x - size / 2, s.y - size / 2, size, size);
  }
}

const draw = now => {
  frame = 0;
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  wind += ((scrollY - lastScroll) * 0.9 - wind) * 0.08;
  lastScroll = scrollY;
  for (const key of ['snow', 'dust']) level[key] += (goal[key] - level[key]) * Math.min(1, dt * 1.6);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  drawFlakes(now / 1000, dt);
  drawSparks(now / 1000, dt);
  ctx.globalAlpha = 1;
  wake();
};
function wake() {
  if (ctx && !frame && !document.hidden) frame = requestAnimationFrame(draw);
}

export function initAtmosphere() {
  canvas = $('[data-atmosphere]');
  ctx = moving() ? canvas.getContext('2d') : null;
  if (!ctx) { canvas.remove(); return; }
  sprites = { snow: sprite('#ffffff', '#ffffffcc'), gold: sprite('#fffbe6', '#ffd97acc') };
  fit();
  addEventListener('resize', fit);
  document.addEventListener('visibilitychange', wake);
  const watch = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) goal = MOODS[e.target.dataset.mood];
  }), { rootMargin: '-50% 0px' });
  $$('[data-mood]').forEach(section => watch.observe(section));
  wake();
}

/** Centelhas douradas a partir de um ponto da tela. */
export function burst(x, y, { count = 26, power = 220, gravity = 90, spread = Math.PI * 2, size = 9 } = {}) {
  if (!ctx) return;
  for (let i = 0; i < count && sparks.length < 220; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * spread, speed = power * (0.25 + Math.random() * 0.75);
    sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, gravity, size: size * (0.5 + Math.random()), life: 1, span: 0.9 + Math.random() * 1.3 });
  }
  wake();
}

export const burstFrom = (el, options) => {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, options);
};
