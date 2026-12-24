import { $, $$, moving } from '../core/env.js';
import { initLightbox } from './lightbox.js';

export function initGallery(section) {
  const items = $$('.grid button', section), filters = $$('[data-filter]', section);
  const visible = () => items.filter(i => !i.hidden);
  // No desktop as colunas pares descem um pouco, também depois de filtrar
  const stagger = () => visible().forEach((item, n) => item.classList.toggle('even', n % 2 === 1));
  stagger();

  const open = initLightbox($('[data-lightbox]', section));
  items.forEach(item => item.addEventListener('click', () => open(visible(), item)));

  // Filtro: as fotos que ficam deslizam para o novo lugar
  const filter = button => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    filters.forEach(f => f.setAttribute('aria-pressed', f === button));
    const before = new Map(visible().map(i => [i, i.getBoundingClientRect()]));
    if (window.gsap) {
      gsap.killTweensOf(items);
      gsap.set(items, { clearProps: 'all' });
    }
    const category = button.dataset.filter;
    items.forEach(i => { i.hidden = Boolean(category) && !(i.dataset.cat || '').split('|').includes(category); });
    stagger();
    window.ScrollTrigger?.refresh();
    if (!moving()) return;
    visible().forEach((item, n) => {
      const old = before.get(item), now = item.getBoundingClientRect();
      gsap.from(item, old
        ? { x: old.left - now.left, y: old.top - now.top, duration: 0.75, ease: 'expo.out', clearProps: 'all' }
        : { opacity: 0, scale: 0.8, rotation: 6, duration: 0.6, delay: 0.12 + n * 0.05, ease: 'back.out(1.5)', clearProps: 'all' });
    });
  };
  filters.forEach(f => f.addEventListener('click', () => filter(f)));
}
