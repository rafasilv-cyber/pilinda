import { $, $$, hover, moving } from '../core/env.js';
import { split } from '../effects/text.js';

/** Primeira cena: a câmera assenta e a árvore acende de baixo para cima. */
export function revealTree(section) {
  if (!moving()) return;
  const one = selector => $(selector, section), all = selector => $$(selector, section);
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from(all('.hills path'), { y: i => 120 - i * 25, duration: 2.2, stagger: 0.08 }, 0)
    .from(one('.crown-art'), { scale: 1.16, opacity: 0, transformOrigin: '50% 100%', duration: 1.9 }, 0)
    .from(one('.trunk'), { opacity: 0, duration: 0.8 }, 0.3)
    .from(all('.lights').reverse(), { visibility: 'hidden', duration: 0.01, stagger: 0.3 }, 0.7)
    .from(all('.ball').reverse(), { scale: 0, y: -60, rotation: 20, duration: 1.2, stagger: 0.075, ease: 'elastic.out(1, 0.62)', clearProps: 'all' }, 0.9)
    .from(all('.present'), { y: -150, opacity: 0, duration: 0.9, stagger: 0.14, ease: 'bounce.out', clearProps: 'all' }, 1.25)
    .from(one('.star-wrap'), { scale: 0, rotation: -200, duration: 1.4, ease: 'back.out(1.7)', clearProps: 'all' }, 1.7)
    .from(one('.tree-kicker'), { opacity: 0, x: -24, duration: 1 }, 0.6)
    .from(split(one('h2')), { yPercent: 115, rotation: 6, duration: 1.3, stagger: 0.1 }, 0.7)
    .from(one('.tree-intro'), { opacity: 0, y: 20, duration: 1 }, 1.3);

  if (!hover.matches) return;
  const layers = all('.hills path').map(path => [Number(path.dataset.depth), gsap.quickTo(path, 'x', { duration: 1.6, ease: 'power3' })]);
  const tree = gsap.quickTo(one('.tree'), 'x', { duration: 1.4, ease: 'power3' });
  section.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - 0.5;
    layers.forEach(([depth, move]) => move(-x * depth));
    tree(x * 14);
  });
}
