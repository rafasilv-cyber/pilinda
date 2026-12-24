import { $, $$, moving } from '../core/env.js';
import { audio } from '../audio/manager.js';

export function initAlbum(host) {
  if (!window.St) return;
  const pages = host.innerHTML;
  const prev = $('[data-prev]'), next = $('[data-next]'), label = $('[data-page]'), bar = $('[data-page-bar]');
  const seen = new Set();
  let flip, box, spread, current = 0, width = 0, timer, visible = false;

  const total = () => flip.getPageCount();
  const last = () => (spread ? Math.min(current + 1, total() - 1) : current);
  // O conteúdo de cada página entra quando ela é vista pela primeira vez.
  const reveal = (from = current, to = last()) => {
    if (!visible) return;
    $$('.page', box).forEach(page => {
      const n = Number(page.dataset.n);
      if (n < from || n > to) return;
      seen.add(n);
      page.classList.remove('wait');
    });
  };
  const show = () => {
    label.textContent = `${last() > current ? `${current + 1}–${last() + 1}` : current + 1} de ${total()}`;
    bar.style.setProperty('--p', (last() + 1) / total());
    prev.disabled = current === 0;
    next.disabled = last() === total() - 1;
    reveal();
  };
  const build = () => {
    width = innerWidth;
    const room = host.clientWidth - 26;
    spread = room >= 600 && innerWidth > innerHeight;
    const max = Math.min(460, Math.floor(spread ? room / 2 : room));
    const h = Math.round(Math.min(Math.max(400, innerHeight - 262), max * 1.6, 660));
    const w = Math.min(max, Math.round(h / 1.3));
    flip?.destroy();
    box = document.createElement('div');
    box.className = `book-box${spread ? ' spread' : ''}`;
    box.style.width = `${spread ? w * 2 : w}px`;
    const el = box.appendChild(document.createElement('div'));
    el.innerHTML = pages;
    $$('.page', el).forEach((page, n) => {
      page.dataset.n = n;
      page.classList.toggle('wait', moving() && !seen.has(n));
    });
    host.replaceChildren(box);
    if (spread) current -= current % 2;
    flip = new St.PageFlip(el, { width: w, height: h, size: 'fixed', startPage: current, mobileScrollSupport: true, maxShadowOpacity: 0.55, flippingTime: moving() ? 950 : 1, swipeDistance: 24 });
    flip.loadFromHTML($$('.page', el));
    flip.on('flip', e => { current = e.data; show(); });
    // Vale para botão, toque, arraste e teclado: um som por virada
    flip.on('changeState', e => {
      if (e.data !== 'flipping') return;
      audio.play('pagina');
      setTimeout(() => reveal(last() + 1, last() + (spread ? 2 : 1)), 380); // a próxima já assenta com conteúdo
    });
    show();
  };
  build();

  const turn = way => {
    if (way < 0 && current > 0) flip.flipPrev();
    if (way > 0 && last() < total() - 1) flip.flipNext();
  };
  prev.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  host.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') turn(-1);
    if (e.key === 'ArrowRight') turn(1);
  });
  new IntersectionObserver(([entry], watcher) => {
    if (!entry.isIntersecting) return;
    visible = true;
    watcher.disconnect();
    setTimeout(() => reveal(), moving() ? 450 : 0);
  }, { threshold: 0.25 }).observe(host);
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (innerWidth === width) return; // ignora a barra de endereço do celular
      build();
      window.ScrollTrigger?.refresh();
    }, 200);
  });
}
