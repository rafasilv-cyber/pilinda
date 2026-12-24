import { $, moving } from '../core/env.js';

/** Abre um <dialog> como se ele saísse do objeto tocado e volta para ele ao fechar. */
export function createModal(dialog, { onClose } = {}) {
  const card = dialog.firstElementChild;
  let origin = null, entrance = null;

  const offset = () => {
    const from = origin?.getBoundingClientRect(), to = card.getBoundingClientRect();
    if (!from?.width) return { x: 0, y: 30, scale: 0.9 };
    return {
      x: from.left + from.width / 2 - to.left - to.width / 2,
      y: from.top + from.height / 2 - to.top - to.height / 2,
      scale: Math.max(0.08, from.width / to.width),
    };
  };
  const finish = () => {
    dialog.classList.remove('closing');
    dialog.close();
    if (window.gsap) gsap.set(card, { clearProps: 'all' });
  };
  const close = () => {
    if (!dialog.open || dialog.classList.contains('closing')) return;
    onClose?.();
    if (!moving()) return finish();
    dialog.classList.add('closing');
    entrance?.kill();
    gsap.set(card, { clearProps: 'all' });
    gsap.to(card, { ...offset(), opacity: 0, rotation: -6, duration: 0.42, ease: 'power2.in', onComplete: finish });
  };
  const open = from => {
    if (dialog.open) return false;
    origin = from;
    dialog.showModal();
    dialog.scrollTop = 0;
    if (moving()) {
      entrance = gsap.timeline()
        .from(card, { ...offset(), rotation: 9, duration: 0.85, ease: 'expo.out', clearProps: 'transform' })
        .from(card, { opacity: 0, duration: 0.25, clearProps: 'opacity' }, 0);
    }
    return true;
  };

  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
  $('[data-close]', dialog).addEventListener('click', close);
  return { open, close };
}
