import { $, $$, store } from '../core/env.js';
import { audio } from './manager.js';

const session = store('sessionStorage', 'presente:musica');

export function initPlayer(el) {
  const music = $('audio', el), toggle = $('[data-toggle]', el), min = $('[data-min]', el);
  const mixer = $('[data-mixer]', el), panel = $('[data-mixer-panel]', el), effects = $('[data-effects]', el);
  const state = session.read({ time: 0, paused: false });
  let wanted = false, timer;

  const paint = () => {
    el.classList.toggle('playing', wanted);
    toggle.setAttribute('aria-pressed', wanted);
  };
  const remember = () => { if (wanted || music.currentTime) session.write({ time: music.currentTime, paused: !wanted }); };

  const play = async (fade = 1.4) => {
    wanted = true;
    clearTimeout(timer);
    audio.attachMusic(music);
    paint();
    try {
      if (!music.currentTime && state.time) music.currentTime = state.time;
      await music.play();
      if (wanted) audio.fadeMusic(1, fade);
    } catch (error) {
      if (error.name === 'AbortError') return; // pausada antes de começar
      wanted = false;
      paint();
    }
  };
  const pause = () => {
    wanted = false;
    paint();
    audio.fadeMusic(0, 0.6);
    timer = setTimeout(() => { music.pause(); remember(); }, 620);
  };

  toggle.addEventListener('click', () => {
    audio.play(wanted ? 'desligar' : 'ligar');
    if (wanted) pause(); else play();
  });
  // Pausa ou reprodução feita fora do site (fone, tela de bloqueio)
  music.addEventListener('pause', () => { if (wanted) { wanted = false; audio.fadeMusic(0, 0); paint(); } });
  music.addEventListener('play', () => { if (!wanted) { wanted = true; clearTimeout(timer); audio.fadeMusic(1, 0.6); paint(); } });
  addEventListener('pagehide', remember);

  $$('[data-volume]', panel).forEach(input => {
    const fill = () => input.style.setProperty('--v', input.value);
    input.value = audio.settings[input.dataset.volume];
    fill();
    input.addEventListener('input', () => { audio.setVolume(input.dataset.volume, input.value); fill(); });
    // Amostra do novo nível ao soltar o controle
    if (input.dataset.volume !== 'music') input.addEventListener('change', () => audio.play('enfeite'));
  });

  const openPanel = open => {
    if (panel.hidden === !open) return;
    panel.hidden = !open;
    mixer.setAttribute('aria-expanded', open);
    audio.play(open ? 'menu-abrir' : 'menu-fechar');
  };
  mixer.addEventListener('click', () => openPanel(panel.hidden));
  document.addEventListener('pointerdown', e => { if (!panel.contains(e.target) && !mixer.contains(e.target)) openPanel(false); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { openPanel(false); mixer.focus(); } });

  effects.setAttribute('aria-pressed', audio.settings.effects);
  effects.addEventListener('click', () => {
    const on = !audio.settings.effects;
    audio.setEffects(on);
    effects.setAttribute('aria-pressed', on);
  });

  const minimize = small => {
    el.classList.toggle('min', small);
    min.setAttribute('aria-expanded', !small);
    if (small) openPanel(false);
  };
  min.addEventListener('click', () => minimize(!el.classList.contains('min')));
  minimize(matchMedia('(max-width: 1099px), (max-height: 500px)').matches);

  /** Chamado ao abrir o presente. Se ela pausou a música antes, a escolha é respeitada. */
  return () => {
    el.hidden = false;
    if (!state.paused) play(4);
    if (window.gsap) gsap.from(el, { autoAlpha: 0, scale: 0.8, duration: 0.8, delay: 3.6, ease: 'back.out(1.6)', clearProps: 'all' });
  };
}
