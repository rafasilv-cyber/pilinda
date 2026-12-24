import { $, $$ } from '../core/env.js';
import { split } from '../effects/text.js';

/** O filme: palco fixo, a rolagem escolhe a cena e o CSS faz a passagem. Devolve a limpeza. */
export function film() {
  const reel = $('.film'), stage = $('.film-stage'), scenes = $$('.scene', stage), buttons = $$('[data-scene]', stage);
  const bars = buttons.map(b => b.firstElementChild), images = scenes.map(s => $('.scene-photo img', s));
  let active = -1;
  scenes.forEach(s => split($('h3', s)));
  reel.classList.add('cine');

  const show = progress => {
    const at = Math.min(scenes.length - 0.001, progress * scenes.length), index = Math.floor(at);
    images[index].style.setProperty('--drift', `${((at - index - 0.5) * -3).toFixed(2)}%`);
    bars.forEach((bar, i) => bar.style.setProperty('--p', i < index ? 1 : i > index ? 0 : (at - index).toFixed(3)));
    if (index === active) return;
    active = index;
    scenes.forEach((s, i) => {
      s.classList.toggle('on', i === index);
      s.classList.toggle('past', i < index);
      s.inert = i !== index;
    });
    buttons.forEach((b, i) => (i === index ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  };
  const trigger = ScrollTrigger.create({
    trigger: reel, start: 'top top', end: 'bottom bottom',
    onUpdate: self => show(self.progress),
    onToggle: self => reel.classList.toggle('running', self.isActive),
  });
  ScrollTrigger.create({ trigger: reel, start: 'top 55%', once: true, onEnter: () => show(trigger.progress) });

  const jump = e => {
    const i = buttons.indexOf(e.currentTarget);
    scrollTo({ top: trigger.start + (trigger.end - trigger.start) * (i + 0.4) / scenes.length, behavior: 'smooth' });
  };
  buttons.forEach(b => b.addEventListener('click', jump));
  return () => {
    reel.classList.remove('cine', 'running');
    scenes.forEach(s => { s.classList.remove('on', 'past'); s.inert = false; });
    buttons.forEach(b => b.removeEventListener('click', jump));
  };
}
