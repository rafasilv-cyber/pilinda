// Gera a arte original do presente (árvore, texturas) e as versões leves das fotos.
// Uso, na raiz do projeto:  npm i --no-save sharp  &&  node tools/arte.mjs [fotos|texturas|arvore]
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'images');
const art = join(root, 'arte');
mkdirSync(art, { recursive: true });

// Sorteio com semente: o resultado é sempre o mesmo.
let seed = 1505;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const range = (a, b) => a + (b - a) * rnd();
const clamp = v => Math.max(0, Math.min(255, Math.round(v)));

async function fotos() {
  const originals = readdirSync(root, { recursive: true })
    .map(String)
    .filter(f => /\.(png|jpe?g)$/i.test(f) && !f.startsWith('arte'));
  await Promise.all(originals.map(async file => {
    const base = join(root, file).replace(/\.\w+$/, '');
    const load = () => sharp(join(root, file)).rotate();
    await load().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${base}-480.webp`);
    await load().resize({ width: 1080, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${base}-1080.webp`);
    await load().resize({ width: 120 }).blur(7).webp({ quality: 60 }).toFile(`${base}-blur.webp`);
  }));
  console.log(`${originals.length} fotos preparadas`);
}

// Ruído que se repete sem emenda
function tileNoise(size, cells) {
  const grid = Float32Array.from({ length: cells * cells }, () => rnd() * 2 - 1);
  const out = new Float32Array(size * size);
  const ease = t => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const gx = x / size * cells, gy = y / size * cells;
    const x0 = Math.floor(gx), y0 = Math.floor(gy), tx = ease(gx - x0), ty = ease(gy - y0);
    const at = (i, j) => grid[(j % cells) * cells + (i % cells)];
    out[y * size + x] = (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty)
      + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty;
  }
  return out;
}

// Valores positivos viram luz, negativos viram sombra; o resto é transparente.
const relief = (values, size, light, dark, strength) => {
  const px = Buffer.alloc(size * size * 4);
  values.forEach((v, i) => {
    const c = v > 0 ? light : dark;
    px.set([c[0], c[1], c[2], clamp(Math.abs(v) * strength)], i * 4);
  });
  return sharp(px, { raw: { width: size, height: size, channels: 4 } });
};

async function texturas() {
  const S = 256;
  const [a, b, c, d] = [tileNoise(S, 4), tileNoise(S, 32), tileNoise(S, 86), tileNoise(S, 128)];
  const paper = a.map((v, i) => v * 0.35 + b[i] * 0.3 + c[i] * 0.45 + d[i] * 0.4);
  for (let f = 0; f < 90; f++) { // fibras do papel
    let x = rnd() * S, y = rnd() * S, dir = rnd() * 6.28;
    const tone = rnd() > 0.5 ? 0.8 : -0.8;
    for (let k = 0; k < range(10, 34); k++) {
      paper[(Math.floor(y + S) % S) * S + (Math.floor(x + S) % S)] += tone;
      dir += range(-0.25, 0.25); x += Math.cos(dir); y += Math.sin(dir);
    }
  }
  await relief(paper, S, [255, 255, 255], [96, 66, 44], 24).webp({ quality: 55, alphaQuality: 70 }).toFile(join(art, 'papel.webp'));

  const G = 160;
  const grain = Float32Array.from({ length: G * G }, () => (rnd() + rnd() + rnd()) / 1.5 - 1);
  await relief(grain, G, [255, 250, 240], [0, 0, 0], 40).png({ palette: true, colours: 32 }).toFile(join(art, 'granulado.png'));

  // Couro: células de Voronoi com vincos escuros
  const L = 240, n = 20, cell = L / n;
  const pts = Array.from({ length: n * n }, (_, i) => [(i % n + range(0.1, 0.9)) * cell, (Math.floor(i / n) + range(0.1, 0.9)) * cell]);
  const leather = new Float32Array(L * L);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
    let f1 = 1e9, f2 = 1e9;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const gx = cx + i, gy = cy + j;
      const p = pts[((gy + n) % n) * n + ((gx + n) % n)];
      const dist = Math.hypot(p[0] + Math.floor(gx / n) * L - x, p[1] + Math.floor(gy / n) * L - y);
      if (dist < f1) { f2 = f1; f1 = dist; } else if (dist < f2) f2 = dist;
    }
    const edge = f2 - f1;
    leather[y * L + x] = edge < 2.2 ? -(1 - edge / 2.2) : Math.max(0, 0.34 - f1 / cell * 0.5);
  }
  await relief(leather, L, [255, 214, 190], [20, 0, 6], 74).webp({ quality: 60, alphaQuality: 75 }).toFile(join(art, 'couro.webp'));

  // Borda de papel rasgado (usada como máscara)
  let edge = 'M0 40V20', y = 20;
  for (let x = 6; x < 1200; x += range(4, 13)) {
    y = Math.max(5, Math.min(33, y + range(-5, 5)));
    if (x > 1080) y += (20 - y) * ((x - 1080) / 120); // fecha igual ao início: repete sem emenda
    edge += `L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  writeFileSync(join(art, 'rasgo.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 40" preserveAspectRatio="none"><path d="${edge}L1200 20V40Z"/></svg>\n`);
  console.log('texturas prontas');
}

async function arvore() {
  const W = 1000, H = 1250, cx = 500;
  const strokes = [];
  const line = (x1, y1, x2, y2, color, w, o = 1) => strokes.push(
    `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${color}" stroke-width="${w.toFixed(1)}" opacity="${o.toFixed(2)}"/>`);
  const mix = (a, b, t) => `rgb(${a.map((v, i) => clamp(v + (b[i] - v) * t)).join()})`;
  for (let k = 0; k < 90; k++) {                // ponteira
    const u = k / 90, th = 1.57 + range(-0.9, 0.9);
    line(cx, 4 + u * 70, cx + Math.cos(th) * 26 * (0.35 + u), 4 + u * 70 + Math.sin(th) * 26, rnd() < 0.5 ? '#3f8a63' : '#1f5f45', 2.4);
  }
  const deep = [8, 34, 27], mid = [27, 92, 66], lit = [104, 172, 122], frost = [214, 238, 226];

  const levels = 19;
  for (let l = levels; l >= 0; l--) {
    const t = l / levels;                       // 0 = topo, 1 = base
    const y0 = 40 + 1060 * Math.pow(t, 0.94);
    const half = 26 + 440 * Math.pow(t, 0.9);
    const drop = 40 + 78 * t;
    const count = Math.round(9 + 16 * t);
    // sombra sob a camada, para separar os galhos
    if (l < levels - 1 && l > 0) strokes.push(`<ellipse cx="${cx}" cy="${y0 + drop * 0.55}" rx="${half * 0.8}" ry="${drop * 0.66}" fill="#041813" opacity=".5"/>`);
    const order = Array.from({ length: count }, (_, i) => i).sort((p, q) => Math.abs(q - count / 2) - Math.abs(p - count / 2));
    for (const i of order) {
      const a = ((i + range(0.2, 0.8)) / count * 2 - 1) * 1.5;
      const reach = half * range(0.88, 1.05);
      const ex = cx + Math.sin(a) * reach, ey = y0 + Math.cos(a) * drop + range(-7, 9) - Math.abs(Math.sin(a)) * 4;
      const sx = cx + Math.sin(a) * reach * 0.12, sy = y0 - 34 - 14 * t;
      const qx = (sx + ex) / 2 + Math.sin(a) * 12, qy = Math.min(sy, ey) + Math.abs(ey - sy) * 0.42 - 8;
      const steps = Math.round(16 + 17 * t);
      const sun = 0.5 - Math.sin(a) * 0.32;     // luz vem da esquerda
      for (let k = 2; k <= steps; k++) {
        const u = k / steps, v = 1 - u;
        const x = v * v * sx + 2 * v * u * qx + u * u * ex, y = v * v * sy + 2 * v * u * qy + u * u * ey;
        const ang = Math.atan2(2 * v * (qy - sy) + 2 * u * (ey - qy), 2 * v * (qx - sx) + 2 * u * (ex - qx));
        const len = (15 + 14 * t) * (1 - u * 0.42) * range(0.8, 1.2);
        for (const side of [-1, 1]) for (let m = 0; m < 2; m++) {
          const th = ang + side * range(0.35, 0.95);
          const shade = Math.min(1, Math.pow(u, 1.5) * (0.5 + sun) * range(0.55, 1.12));
          const color = shade < 0.5 ? mix(deep, mid, shade * 2) : mix(mid, lit, (shade - 0.5) * 1.5);
          line(x, y, x + Math.cos(th) * len, y + Math.sin(th) * len + 2, color, range(1.7, 3.1));
        }
        if (u > 0.72 && rnd() < 0.34) {         // geada nas pontas
          const th = ang + range(-0.7, 0.7);
          line(x, y - 2, x + Math.cos(th) * len * 0.62, y - 2 + Math.sin(th) * len * 0.62, mix(lit, frost, 0.8), range(1.4, 2.6), range(0.3, 0.75));
        }
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round">
    <path d="M500 60L840 1080Q500 1170 160 1080Z" fill="#071f18"/>${strokes.join('')}</svg>`;
  await sharp(Buffer.from(svg), { unlimited: true }).resize(900).webp({ quality: 74, alphaQuality: 85 }).toFile(join(art, 'arvore.webp'));
  console.log('árvore pronta');
}

const jobs = { fotos, texturas, arvore };
const wanted = process.argv.slice(2);
await Promise.all(Object.entries(jobs).filter(([k]) => !wanted.length || wanted.includes(k)).map(([, job]) => job()));
