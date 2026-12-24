import { $, moving } from '../core/env.js';

let busy = false;

/** Vai até um capítulo. Longe: fecha um véu, troca de cena e abre. Perto: rola suavemente. */
export function travel(target) {
  const go = behavior => {
    target.scrollIntoView({ behavior, block: 'start' });
    history.replaceState(null, '', `#${target.id}`);
  };
  if (!moving()) return go('instant');
  if (Math.abs(target.getBoundingClientRect().top) < innerHeight * 1.6) return go('smooth');
  if (busy) return;
  busy = true;
  const veil = $('[data-veil]'), star = veil.firstElementChild;
  gsap.timeline({ onComplete: () => { gsap.set([veil, star], { clearProps: 'all' }); busy = false; } })
    .set(veil, { visibility: 'visible' })
    .fromTo(veil, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, ease: 'power3.inOut' })
    .fromTo(star, { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2)' }, 0.25)
    .add(() => { go('instant'); window.ScrollTrigger?.update(); })
    .to(star, { scale: 0, rotation: 120, duration: 0.35, ease: 'power2.in' }, '+=0.12')
    .to(veil, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.65, ease: 'power3.inOut' }, '-=0.12');
}
