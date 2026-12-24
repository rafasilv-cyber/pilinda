import { $, $$ } from '../core/env.js';
import { audio } from '../audio/manager.js';
import { burstFrom } from '../effects/atmosphere.js';
import { createModal } from '../transitions/modal.js';

// Cada bola toca uma nota da mesma escala (pentatônica): abrir todas vira uma melodia.
const NOTES = [0, 2, 4, 7, 9, 12, 14, 9, 7, 12].map(semitone => 2 ** ((semitone - 7) / 12));

export function initTree(section) {
  const dialog = $('[data-memory]', section), img = $('img', dialog), photo = $('.memory-photo', dialog);
  const progress = $('.tree-progress', section), output = $('output', section);
  const balls = $$('.ball', section);
  const modal = createModal(dialog, { onClose: () => audio.play('foto-fechar') });
  const sound = {
    foto(button) {
      audio.play('enfeite', { rate: NOTES[balls.indexOf(button) % NOTES.length] });
      audio.play('foto-abrir', { delay: 0.05, gain: 0.55 });
    },
    presente() { audio.play('presente'); },
    carta() {
      audio.play('carta');
      audio.play('brilho', { delay: 0.25 });
    },
  };
  const count = () => {
    const seen = balls.filter(b => b.classList.contains('seen')).length;
    if (!seen) return;
    progress.classList.add('on');
    progress.style.setProperty('--p', seen / balls.length);
    output.textContent = seen === balls.length ? 'Você abriu todas. Agora toque na estrela.' : `${seen} de ${balls.length} lembranças abertas`;
    if (seen < balls.length || section.classList.contains('complete')) return;
    section.classList.add('complete');
    audio.play('completo', { delay: 0.5 });
    balls.forEach((ball, i) => setTimeout(() => burstFrom(ball, { count: 7, power: 120 }), 300 + i * 90));
  };

  $$('[data-msg]', section).forEach(button => button.addEventListener('click', () => {
    const { title, msg, src, kind } = button.dataset;
    dialog.dataset.kind = kind;
    photo.hidden = !src;
    if (src) {
      // A miniatura já carregada segura o lugar até a foto grande chegar
      const thumb = $('img', button);
      img.width = thumb.getAttribute('width');
      img.height = thumb.getAttribute('height');
      img.style.backgroundImage = `url("${thumb.currentSrc || thumb.src}")`;
      img.src = src;
    } else img.removeAttribute('src');
    img.alt = src ? title : '';
    $('h3', dialog).textContent = title;
    $('p', dialog).textContent = msg;
    if (!modal.open(button)) return;
    sound[kind](button);
    burstFrom(button, { count: kind === 'carta' ? 46 : 20 });
    button.classList.add('seen');
    if (kind === 'carta') section.classList.add('star-seen');
    count();
  }));
}
