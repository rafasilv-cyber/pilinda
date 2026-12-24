import { $, $$, moving } from '../core/env.js';
import { audio } from '../audio/manager.js';

const REST = { x: 0, y: 0, scale: 1, opacity: 1, clipPath: 'inset(0px 0px 0px 0px)' };

/** Ampliação das fotos. Devolve open(lista, item). */
export function initLightbox(box) {
  const stage = $('.lightbox-stage', box), img = $('img', stage), background = $('.lightbox-bg', box), caption = $('p', box);
  const details = $$('p, nav, .lightbox-close', box);
  let list = [], index = 0, closing = false, drag = null;

  const at = n => list[(n + list.length) % list.length];
  const fill = () => {
    const item = at(index), thumb = $('img', item);
    img.src = item.dataset.full;
    img.alt = thumb.alt;
    img.width = thumb.getAttribute('width');
    img.height = thumb.getAttribute('height');
    background.style.backgroundImage = `url("${item.dataset.blur}")`;
    caption.textContent = thumb.alt;
    $('output', box).textContent = `${index + 1} de ${list.length}`;
    [1, -1].forEach(way => { new Image().src = at(index + way).dataset.full; }); // vizinhas prontas
  };
  // Posição em que a foto grande cobre exatamente a miniatura
  const overThumb = () => {
    const thumb = $('img', at(index)), from = thumb.getBoundingClientRect(), to = img.getBoundingClientRect();
    if (!from.width || !to.width || from.bottom < 0 || from.top > innerHeight) return { scale: 0.86, opacity: 0, transformOrigin: '50% 50%' };
    const scale = Math.max(from.width / to.width, from.height / to.height);
    const [px, py = 50] = getComputedStyle(thumb).objectPosition.split(' ').map(parseFloat);
    const spareX = to.width - from.width / scale, spareY = to.height - from.height / scale;
    const left = spareX * px / 100, top = spareY * py / 100;
    return {
      transformOrigin: '0 0', scale,
      x: from.left - to.left - left * scale,
      y: from.top - to.top - top * scale,
      clipPath: `inset(${top}px ${spareX - left}px ${spareY - top}px ${left}px)`,
    };
  };

  const open = async (items, item) => {
    if (box.open) return;
    list = items;
    index = items.indexOf(item);
    fill();
    box.showModal();
    audio.play('foto-abrir');
    if (!moving()) return;
    gsap.set(img, { opacity: 0 });
    gsap.fromTo(background, { opacity: 0 }, { opacity: 0.5, duration: 0.8, clearProps: 'opacity' });
    gsap.fromTo(details, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, delay: 0.45, ease: 'power3.out', clearProps: 'opacity,transform' });
    await img.decode().catch(() => {});
    if (!box.open || closing) return;
    gsap.set(img, { clearProps: 'all' });
    gsap.fromTo(img, overThumb(), { ...REST, duration: 0.8, ease: 'expo.inOut', clearProps: 'all' });
  };
  const finish = () => {
    closing = false;
    box.close();
    if (window.gsap) gsap.set([img, background, ...details], { clearProps: 'opacity,transform,clipPath,transformOrigin' });
  };
  const close = () => {
    if (!box.open || closing) return;
    audio.play('foto-fechar');
    if (!moving()) return finish();
    closing = true;
    gsap.killTweensOf([img, background, ...details]);
    gsap.set(img, { clearProps: 'all' });
    gsap.to(details, { opacity: 0, duration: 0.2 });
    gsap.to(background, { opacity: 0, duration: 0.45 });
    gsap.to(img, { ...overThumb(), duration: 0.55, ease: 'power3.inOut', onComplete: finish });
  };
  const step = way => {
    if (closing || list.length < 2) return;
    index = (index + way + list.length) % list.length;
    audio.play('passar');
    if (!moving()) return fill();
    gsap.killTweensOf(img);
    gsap.to(img, {
      x: -way * 70, opacity: 0, rotation: -way * 2, duration: 0.2, ease: 'power2.in',
      onComplete: async () => {
        fill();
        await img.decode().catch(() => {});
        if (closing || !box.open) return;
        gsap.fromTo(img, { x: way * 110, opacity: 0, rotation: way * 2.5, scale: 0.96 }, { x: 0, opacity: 1, rotation: 0, scale: 1, duration: 0.65, ease: 'expo.out', overwrite: true, clearProps: 'all' });
        gsap.fromTo(caption, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, overwrite: true, clearProps: 'opacity,transform' });
      },
    });
  };

  $$('[data-step]', box).forEach(b => b.addEventListener('click', () => step(Number(b.dataset.step))));
  $('[data-close]', box).addEventListener('click', close);
  box.addEventListener('cancel', e => { e.preventDefault(); close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  // Arraste: a foto acompanha o dedo. Para os lados troca, para baixo fecha; toque fora da foto fecha.
  stage.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, moved: false, outside: e.target === stage };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = Math.max(0, e.clientY - drag.y);
    drag.moved ||= Math.hypot(dx, dy) > 8;
    if (drag.moved && !closing && moving()) gsap.set(img, { x: dx, y: dy * 0.6, rotation: dx * 0.012 });
  });
  const release = e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, { moved, outside } = drag;
    drag = null;
    if (!moved) { if (outside && e.type === 'pointerup') close(); return; }
    if (dy > 110 && dy > Math.abs(dx)) close();
    else if (Math.abs(dx) > 55) step(dx < 0 ? 1 : -1);
    else if (moving()) gsap.to(img, { x: 0, y: 0, rotation: 0, duration: 0.5, ease: 'back.out(1.6)', clearProps: 'all' });
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  return open;
}
