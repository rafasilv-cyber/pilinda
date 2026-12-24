import { store } from '../core/env.js';

// nome: [arquivos, ganho, intervalo mínimo em ms, variação de tom]
const SOUNDS = {
  clique: [['clique'], 1.3, 50, 0.04],
  'menu-abrir': [['menu-abrir'], 0.7, 200, 0],
  'menu-fechar': [['menu-fechar'], 0.7, 200, 0],
  ligar: [['ligar'], 0.7, 150, 0],
  desligar: [['desligar'], 0.7, 150, 0],
  pagina: [['pagina-1', 'pagina-2', 'pagina-3'], 0.95, 260, 0.05],
  lacre: [['lacre'], 0.9, 500, 0],
  envelope: [['envelope'], 0.9, 500, 0],
  carta: [['carta'], 0.8, 400, 0.03],
  'foto-abrir': [['foto-abrir'], 1.1, 200, 0.03],
  'foto-fechar': [['foto-fechar'], 0.7, 200, 0.03],
  passar: [['foto-passar'], 0.75, 110, 0.05],
  enfeite: [['enfeite'], 0.75, 120, 0],
  brilho: [['brilho'], 0.75, 400, 0],
  completo: [['completo'], 0.8, 1000, 0],
  presente: [['presente'], 0.85, 300, 0],
  surpresa: [['surpresa'], 1, 2000, 0],
  final: [['final'], 0.8, 3000, 0],
};
const MAX_VOICES = 6;
const folder = new URL('../../audio/sfx/', import.meta.url);
const saved = store('localStorage', 'presente:som');

/** Saída única de áudio: efeitos e música passam por ela, cada um com seu volume. */
class AudioManager {
  settings = saved.read({ master: 1, music: 0.6, sfx: 0.8, effects: true });
  #ctx = null;
  #bus = {};
  #files = new Map();   // arquivo -> Promise<ArrayBuffer>
  #buffers = new Map(); // arquivo -> Promise<AudioBuffer>
  #last = new Map();
  #voices = 0;
  #music = null;

  /** Baixa os efeitos com antecedência; a decodificação espera o primeiro toque. */
  preload() {
    if (!this.settings.effects) return;
    Object.values(SOUNDS).flatMap(([files]) => files).forEach(name => this.#fetch(name));
  }

  #fetch(name) {
    if (!this.#files.has(name)) {
      const request = fetch(new URL(`${name}.wav`, folder)).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))));
      request.catch(() => this.#files.delete(name));
      this.#files.set(name, request);
    }
    return this.#files.get(name);
  }

  #buffer(name) {
    if (!this.#buffers.has(name)) {
      const decoded = this.#fetch(name).then(data => this.#ctx.decodeAudioData(data));
      decoded.catch(() => { this.#buffers.delete(name); this.#files.delete(name); });
      this.#buffers.set(name, decoded);
    }
    return this.#buffers.get(name);
  }

  /** Precisa ser chamado dentro de um gesto da pessoa (regra dos navegadores). */
  unlock() {
    if (!this.#ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      try { this.#ctx = new Context(); } catch { return false; }
      const gain = to => { const g = this.#ctx.createGain(); g.connect(to); return g; };
      this.#bus.master = gain(this.#ctx.destination);
      this.#bus.sfx = gain(this.#bus.master);
      this.#bus.music = gain(this.#bus.master);
      this.#bus.duck = gain(this.#bus.music);
      this.#bus.fade = gain(this.#bus.duck);
      this.#bus.fade.gain.value = 0;
      this.#apply(0);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.#resume(); });
    }
    this.#resume();
    return true;
  }

  #resume() {
    if (this.#ctx && this.#ctx.state !== 'running') this.#ctx.resume().catch(() => {});
  }

  #ramp(node, value, seconds) {
    const now = this.#ctx.currentTime, param = node.gain, current = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(current, now);
    param.linearRampToValueAtTime(value, now + Math.max(0.015, seconds));
  }

  // O ouvido percebe volume em curva: o quadrado deixa o controle natural.
  #apply(seconds = 0.08) {
    const { master, music, sfx } = this.settings;
    if (this.#ctx) {
      this.#ramp(this.#bus.master, master ** 2, seconds);
      this.#ramp(this.#bus.music, music ** 2, seconds);
      this.#ramp(this.#bus.sfx, sfx ** 2, seconds);
    }
    if (this.#music && !this.#music.routed) this.#music.el.volume = (master * music) ** 2;
  }

  setVolume(channel, value) {
    this.settings[channel] = Math.min(1, Math.max(0, Number(value)));
    this.#apply();
    saved.write(this.settings);
  }

  setEffects(on) {
    if (!on) this.play('desligar');
    this.settings.effects = on;
    saved.write(this.settings);
    if (on) { this.preload(); this.play('ligar'); }
  }

  /** rate muda o tom; delay em segundos. Repetições coladas e excesso de vozes são ignorados. */
  async play(name, { rate = 1, delay = 0, gain = 1 } = {}) {
    const sound = SOUNDS[name];
    if (!sound || !this.settings.effects || document.hidden || !this.unlock()) return;
    const [files, level, gap, vary] = sound, now = performance.now();
    if (now - (this.#last.get(name) ?? -1e9) < gap || this.#voices >= MAX_VOICES) return;
    this.#last.set(name, now);
    this.#voices++;
    try {
      const buffer = await this.#buffer(files[Math.floor(Math.random() * files.length)]);
      // Som que chegou tarde demais já não combina com o gesto.
      if (performance.now() - now > 700) throw new Error('atrasado');
      const source = this.#ctx.createBufferSource(), volume = this.#ctx.createGain();
      source.buffer = buffer;
      source.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary);
      volume.gain.value = level * gain;
      source.connect(volume).connect(this.#bus.sfx);
      source.onended = () => { this.#voices--; source.disconnect(); volume.disconnect(); };
      source.start(this.#ctx.currentTime + delay);
    } catch {
      this.#voices--; // sem áudio o site segue igual
    }
  }

  /** Liga a tag de áudio da música à mesma saída. */
  attachMusic(el) {
    if (this.#music) return;
    this.#music = { el, routed: false };
    if (this.unlock()) {
      try {
        this.#ctx.createMediaElementSource(el).connect(this.#bus.fade);
        this.#music.routed = true;
        el.volume = 1;
      } catch { /* a música toca direto pela tag */ }
    }
    this.#apply(0);
  }

  fadeMusic(value, seconds) {
    if (this.#music?.routed) this.#ramp(this.#bus.fade, value, seconds);
  }

  /** Abaixa a música por um instante para o efeito importante respirar. */
  duck(level, seconds) {
    if (!this.#music?.routed || !this.settings.effects) return;
    this.#ramp(this.#bus.duck, level, 0.35);
    clearTimeout(this.#music.timer);
    this.#music.timer = setTimeout(() => this.#ramp(this.#bus.duck, 1, 1.8), seconds * 1000);
  }
}

export const audio = new AudioManager();
