export function initGallery(section) {
  const items = [...section.querySelectorAll('.grid button')];
  const box = section.querySelector('dialog');
  let list = items, index = 0, x = 0;
  const show = i => {
    index = (i + list.length) % list.length;
    const img = list[index].querySelector('img');
    box.querySelector('img').src = img.src;
    box.querySelector('img').alt = img.alt;
    box.querySelector('p').textContent = img.alt;
  };
  items.forEach(b => b.addEventListener('click', () => {
    list = items.filter(i => !i.hidden);
    show(list.indexOf(b));
    box.showModal();
  }));
  const filters = section.querySelectorAll('[data-filter]');
  filters.forEach(f => f.addEventListener('click', () => {
    filters.forEach(o => o.setAttribute('aria-pressed', o === f));
    items.forEach(i => {
      const categorias = (i.dataset.cat || '').split('|');
      i.hidden = !!f.dataset.filter && !categorias.includes(f.dataset.filter);
    });
    window.ScrollTrigger?.refresh();
  }));
  box.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => show(index + Number(b.dataset.step))));
  box.querySelector('[data-close]').onclick = () => box.close();
  box.onclick = e => { if (e.target === box) box.close(); };
  box.onkeydown = e => { if (e.key === 'ArrowLeft') show(index - 1); if (e.key === 'ArrowRight') show(index + 1); };
  box.ontouchstart = e => { x = e.touches[0].clientX; };
  box.ontouchend = e => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 50) show(index + (d < 0 ? 1 : -1)); };
}
