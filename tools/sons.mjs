// Sintetiza todos os efeitos sonoros do presente. São sons originais, sem amostras de terceiros.
// Uso, na raiz do projeto:  node tools/sons.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 32000;
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'audio', 'sfx');
mkdirSync(out, { recursive: true });

let seed = 77;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const white = () => rnd() * 2 - 1;
const buffer = seconds => new Float32Array(Math.ceil(seconds * SR));
const mix = (into, src, at = 0, gain = 1) => {
  const o = Math.round(at * SR);
  for (let i = 0; i < src.length && i + o < into.length; i++) into[i + o] += src[i] * gain;
  return into;
};
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Curva por pontos [tempo, valor]
const curve = (points, t) => {
  for (let i = 1; i < points.length; i++) if (t <= points[i][0]) {
    const [t0, v0] = points[i - 1], [t1, v1] = points[i];
    return v0 + (v1 - v0) * smooth(t0, t1, t);
  }
  return points.at(-1)[1];
};

// Ruído filtrado com frequência móvel (filtro de estado variável)
function sweep(seconds, freq, amp, { q = 0.8, mode = 'band', flutter = 0, flutterHz = 55 } = {}) {
  const b = buffer(seconds);
  let low = 0, band = 0, slow = 0;
  const k = 1 - Math.exp(-2 * Math.PI * flutterHz / SR);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2 * Math.sin(Math.PI * Math.min(0.2, curve(freq, t) / SR));
    const x = white();
    low += f * band;
    const high = x - low - band / q;
    band += f * high;
    slow += (white() - slow) * k;
    const wobble = 1 - flutter + flutter * Math.min(2.4, Math.abs(slow) * 14);
    b[i] = (mode === 'low' ? low : band) * curve(amp, t) * wobble;
  }
  return b;
}
// Estalos minúsculos: a "voz" do papel
function crackle(seconds, density, amp, freq = 4200) {
  const b = buffer(seconds);
  for (let n = 0; n < density * seconds; n++) {
    const at = rnd() * seconds, gain = curve(amp, at) * (0.3 + rnd() * 0.7), f = freq * (0.6 + rnd() * 0.9), dur = 0.0015 + rnd() * 0.005;
    const o = Math.floor(at * SR);
    for (let i = 0; i < dur * 5 * SR && o + i < b.length; i++) b[o + i] += Math.sin(2 * Math.PI * f * i / SR + n) * Math.exp(-i / SR / dur) * gain * (0.6 + 0.4 * white());
  }
  return b;
}
// Sino delicado (celesta): parciais levemente inarmônicos
function bell(freq, seconds, { bright = 0.5, attack = 0.004 } = {}) {
  const b = buffer(seconds);
  const partials = [[1, 1, 1], [2.001, 0.32 * bright + 0.1, 0.62], [3.01, 0.2 * bright, 0.4], [4.07, 0.24 * bright, 0.26], [6.2, 0.1 * bright, 0.14]];
  for (const [ratio, gain, life] of partials) {
    const f = freq * ratio;
    if (f > SR * 0.42) continue;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += Math.sin(2 * Math.PI * f * t) * gain * Math.min(1, t / attack) * Math.exp(-t / (seconds * 0.23 * life));
    }
  }
  return b;
}
// Corda dedilhada (Karplus-Strong), para o glissando de harpa
function pluck(freq, seconds, damp = 0.5) {
  const b = buffer(seconds), period = Math.round(SR / freq);
  const ring = Float32Array.from({ length: period }, white);
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < period; i++) ring[i] = (ring[i] + ring[(i + 1) % period]) / 2;
  for (let i = 0; i < b.length; i++) {
    const p = i % period, next = ring[(p + 1) % period];
    b[i] = ring[p];
    ring[p] = (ring[p] * damp + next * (1 - damp)) * 0.9975;
  }
  return b;
}
function pad(freqs, seconds, amp) {
  const b = buffer(seconds);
  freqs.forEach((f, n) => [-0.6, 0.6].forEach(det => {
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += (Math.sin(2 * Math.PI * (f + det) * t + n) + 0.18 * Math.sin(4 * Math.PI * (f + det) * t)) * curve(amp, t) / freqs.length;
    }
  }));
  return b;
}
function thud(freq, seconds, gain = 1) {
  const b = buffer(seconds);
  let phase = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    phase += 2 * Math.PI * freq * (1 + 0.9 * Math.exp(-t * 60)) / SR;
    b[i] = Math.sin(phase) * Math.exp(-t / (seconds * 0.2)) * Math.min(1, t / 0.002) * gain;
  }
  return b;
}
// Ambiência curta de sala
function room(dry, wet = 0.25, tail = 0.6) {
  const b = new Float32Array(dry.length + Math.floor(tail * SR));
  const src = new Float32Array(b.length); src.set(dry);
  for (const [ms, fb] of [[29.7, 0.77], [37.1, 0.75], [41.1, 0.73], [43.7, 0.71]]) {
    const d = Math.round(ms * SR / 1000), line = new Float32Array(d);
    let lp = 0;
    for (let i = 0; i < b.length; i++) {
      const y = line[i % d];
      lp += (y - lp) * 0.45;
      line[i % d] = src[i] + lp * fb;
      b[i] += y * wet * 0.4;
    }
  }
  for (const [ms, g] of [[5, 0.7], [1.7, 0.7]]) {
    const d = Math.round(ms * SR / 1000), line = new Float32Array(d);
    for (let i = 0; i < b.length; i++) { const y = line[i % d], x = b[i] + y * g; line[i % d] = x; b[i] = y - x * g; }
  }
  for (let i = 0; i < b.length; i++) b[i] += src[i];
  return b;
}

function save(name, data, peak) {
  let max = 0;
  let dc = 0;
  for (const v of data) max = Math.max(max, Math.abs(v));
  let end = data.length;
  while (end > 1 && Math.abs(data[end - 1]) < max * 0.0025) end--;
  const fade = Math.min(end, Math.round(0.03 * SR)), pcm = Buffer.alloc(44 + end * 2);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + end * 2, 4); pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36); pcm.writeUInt32LE(end * 2, 40);
  for (let i = 0; i < end; i++) {
    const k = Math.min(1, i / 24) * Math.min(1, (end - i) / fade);
    pcm.writeInt16LE(Math.round(data[i] / max * peak * k * 32767), 44 + i * 2);
    dc += data[i];
  }
  writeFileSync(join(out, `${name}.wav`), pcm);
  console.log(`${name.padEnd(14)} ${(end / SR).toFixed(2)}s  ${(pcm.length / 1024).toFixed(0)} KB  pico ${peak}`);
}

// ---- Interface
save('clique', mix(mix(buffer(0.12), thud(320, 0.07, 0.8)), sweep(0.03, [[0, 3200]], [[0, 0], [0.002, 1], [0.03, 0]]), 0, 0.5), 0.34);
save('menu-abrir', room(mix(mix(buffer(0.4), sweep(0.32, [[0, 900], [0.3, 3400]], [[0, 0], [0.16, 0.5], [0.32, 0]])), bell(784, 0.35, { bright: 0.2 }), 0.12, 0.25), 0.15, 0.2), 0.3);
save('menu-fechar', sweep(0.28, [[0, 3000], [0.28, 700]], [[0, 0], [0.07, 0.5], [0.28, 0]]), 0.24);
save('ligar', room(mix(mix(buffer(0.7), bell(587.33, 0.45, { bright: 0.25 })), bell(880, 0.6, { bright: 0.25 }), 0.09), 0.25, 0.3), 0.34);
save('desligar', room(mix(mix(buffer(0.6), bell(880, 0.35, { bright: 0.15 })), bell(587.33, 0.5, { bright: 0.15 }), 0.09), 0.2, 0.25), 0.28);

// ---- Papel
const page = (dur, bright) => {
  const b = buffer(dur + 0.12);
  mix(b, sweep(dur, [[0, 1500 * bright], [dur * 0.45, 4300 * bright], [dur, 1900 * bright]], [[0, 0], [dur * 0.12, 0.4], [dur * 0.28, 0.16], [dur * 0.6, 0.8], [dur * 0.86, 0.3], [dur, 0]], { flutter: 0.7 }));
  mix(b, crackle(dur, 150, [[0, 0.1], [dur * 0.55, 0.3], [dur, 0]]), 0, 0.7);
  mix(b, sweep(0.1, [[0, 420]], [[0, 0], [0.008, 1], [0.1, 0]], { mode: 'low' }), dur * 0.84, 0.8);
  return room(b, 0.08, 0.12);
};
save('pagina-1', page(0.52, 1), 0.5);
save('pagina-2', page(0.6, 0.86), 0.5);
save('pagina-3', page(0.46, 1.14), 0.48);
save('envelope', room(mix(mix(buffer(0.95), sweep(0.8, [[0, 1100], [0.35, 3200], [0.8, 1500]], [[0, 0], [0.08, 0.5], [0.22, 0.2], [0.45, 0.75], [0.8, 0]], { flutter: 0.75, flutterHz: 38 })), crackle(0.85, 210, [[0, 0.5], [0.3, 0.25], [0.6, 0.4], [0.85, 0]], 3600)), 0.1, 0.15), 0.52);
save('carta', room(sweep(0.95, [[0, 2100], [0.6, 5200], [0.95, 3400]], [[0, 0], [0.25, 0.45], [0.65, 0.6], [0.95, 0]], { flutter: 0.35, flutterHz: 24 }), 0.1, 0.15), 0.36);
save('lacre', room(mix(mix(mix(buffer(0.4), crackle(0.09, 420, [[0, 1], [0.09, 0]], 2300)), thud(170, 0.16, 0.9)), crackle(0.22, 60, [[0, 0.4], [0.22, 0]], 3000), 0.08), 0.12, 0.15), 0.52);

// ---- Fotografias
const shutter = sweep(0.025, [[0, 2800]], [[0, 0], [0.002, 1], [0.025, 0]], { q: 1.6 });
save('foto-abrir', room(mix(mix(mix(mix(buffer(0.5), shutter), shutter, 0.075, 0.75), thud(210, 0.06, 0.35), 0.075), sweep(0.34, [[0, 1700], [0.34, 3900]], [[0, 0], [0.14, 0.35], [0.34, 0]], { flutter: 0.4 }), 0.1, 0.6), 0.12, 0.2), 0.42);
save('foto-fechar', sweep(0.3, [[0, 3600], [0.3, 1300]], [[0, 0], [0.06, 0.6], [0.3, 0]], { flutter: 0.45 }), 0.3);
save('foto-passar', mix(sweep(0.26, [[0, 2300], [0.26, 4300]], [[0, 0], [0.1, 0.7], [0.26, 0]], { flutter: 0.5 }), sweep(0.03, [[0, 900]], [[0, 0], [0.003, 1], [0.03, 0]]), 0.2, 0.5), 0.34);

// ---- Brilhos (ré maior pentatônica)
const D = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.51, 1479.98, 1760];
save('enfeite', room(mix(bell(D[3], 1.1, { bright: 0.55 }), bell(D[5], 0.9, { bright: 0.3 }), 0.05, 0.35), 0.3, 0.5), 0.36);
const reveal = buffer(1.6);
[3, 5, 6, 8].forEach((n, i) => mix(reveal, bell(D[n], 1.1, { bright: 0.35 }), i * 0.085, 0.8 - i * 0.12));
save('brilho', room(reveal, 0.35, 0.6), 0.36);
const done = buffer(2.4);
[0, 2, 3, 5, 7, 8].forEach((n, i) => mix(done, bell(D[n], 1.7, { bright: 0.45 }), i * 0.12, 0.8));
save('completo', room(mix(done, pad([293.66, 440, 587.33], 2.4, [[0, 0], [0.8, 0.35], [2.4, 0]])), 0.35, 0.8), 0.42);

// ---- Presente e surpresa
const box = buffer(1.5);
mix(box, sweep(0.36, [[0, 1300], [0.36, 2600]], [[0, 0], [0.1, 0.5], [0.36, 0]], { flutter: 0.7 }));
mix(box, thud(140, 0.2, 0.7), 0.3);
[0, 3, 5].forEach((n, i) => mix(box, bell(D[n], 1, { bright: 0.35 }), 0.34 + i * 0.07, 0.42));
save('presente', room(box, 0.25, 0.4), 0.42);

const wow = buffer(4.4);
mix(wow, sweep(0.5, [[0, 1500], [0.5, 3300]], [[0, 0], [0.2, 0.35], [0.5, 0]], { flutter: 0.7 }));
mix(wow, thud(98, 0.5, 0.6), 0.42);
const scale = [146.83, 185, 220, 246.94, 293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880, 987.77, 1174.66];
scale.forEach((f, i) => mix(wow, pluck(f, 2.4), 0.5 + i * 0.062, 0.42));
mix(wow, pad([146.83, 220, 293.66, 369.99], 3.6, [[0, 0], [1.1, 0.5], [3.6, 0]]), 0.5, 1);
[5, 7, 8].forEach((n, i) => mix(wow, bell(D[n], 1.8, { bright: 0.35 }), 1.5 + i * 0.16, 0.24));
save('surpresa', room(wow, 0.35, 0.9), 0.55);

const end = buffer(4);
mix(end, pad([146.83, 220, 293.66, 440], 4, [[0, 0], [1.4, 0.55], [4, 0]]));
[0, 3, 7, 5].forEach((n, i) => mix(end, bell(D[n], 2.2, { bright: 0.2 }), 0.5 + i * 0.42, 0.34));
save('final', room(end, 0.4, 0.9), 0.36);
