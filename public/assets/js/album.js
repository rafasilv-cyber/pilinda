export function initAlbum(host) {
  if (!window.St) return;
  const pages = host.innerHTML;
  const $ = s => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let flip, current = 0, width = 0, timer;
  const show = () => { $('[data-page]').textContent = `${current + 1} de ${flip.getPageCount()}`; };
  const build = () => {
    width = innerWidth;
    const room = host.clientWidth;
    const spread = room >= 600 && innerWidth > innerHeight;
    const max = Math.min(460, Math.floor(spread ? room / 2 : room));
    const h = Math.round(Math.min(Math.max(420, innerHeight - 150), max * 1.6, 660));
    const w = Math.min(max, Math.round(h / 1.3));
    flip?.destroy();
    const box = document.createElement('div');
    box.style.cssText = `width:${spread ? w * 2 : w}px;margin:auto`;
    const el = box.appendChild(document.createElement('div'));
    el.innerHTML = pages;
    host.replaceChildren(box);
    flip = new St.PageFlip(el, { width: w, height: h, size: 'fixed', mobileScrollSupport: true, maxShadowOpacity: 0.4, flippingTime: still ? 1 : 900 });
    flip.loadFromHTML(el.querySelectorAll('.page'));
    flip.turnToPage(current);
    flip.on('flip', e => { current = e.data; show(); });
    show();
  };
  build();
  $('[data-prev]').onclick = () => flip.flipPrev();
  $('[data-next]').onclick = () => flip.flipNext();
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (innerWidth === width) return; // ignora a barra de endereço do celular
      build();
      window.ScrollTrigger?.refresh();
    }, 200);
  });
}
