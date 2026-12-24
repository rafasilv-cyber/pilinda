import { $$, hover, moving } from '../core/env.js';

/** Objetos que se inclinam de leve na direção do ponteiro (só com mouse). */
export function initTilt() {
  if (!moving() || !hover.matches) return;
  $$('[data-tilt] ').forEach(el => {
    const max = Number(el.dataset.tilt), area = el.closest('section');
    const move = (x, y) => gsap.to(el, { rotationY: x * 2 * max, rotationX: -y * max, duration: 1.1, ease: 'power3.out', overwrite: 'auto' });
    area.addEventListener('pointermove', e => move(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5));
    area.addEventListener('pointerleave', () => move(0, 0));
  });
}
