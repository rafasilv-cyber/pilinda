import { $, $$, moving } from '../core/env.js';
import { audio } from '../audio/manager.js';
import { travel } from '../transitions/veil.js';

export function initChapters() {
  const menu = $('[data-chapters]'), opener = $('[data-menu]');
  const links = $$('a', menu), sections = links.map(a => $(a.hash));
  let closing = false;

  const origin = () => {
    const r = opener.getBoundingClientRect();
    return `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
  };
  const mark = () => {
    let here = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= innerHeight / 2) here = i; });
    links.forEach((a, i) => (i === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    return links[here];
  };
  const open = () => {
    const current = mark();
    menu.showModal();
    current.focus({ preventScroll: true });
    audio.play('menu-abrir');
    if (!moving()) return;
    const radius = Math.hypot(innerWidth, innerHeight);
    gsap.fromTo(menu, { clipPath: `circle(0px at ${origin()})` }, { clipPath: `circle(${radius}px at ${origin()})`, duration: 0.9, ease: 'power3.inOut', clearProps: 'clipPath' });
    gsap.from(links, { opacity: 0, y: 34, rotation: 2, stagger: 0.055, duration: 0.7, delay: 0.25, ease: 'expo.out', clearProps: 'opacity,transform' });
  };
  const close = then => {
    if (!menu.open || closing) return;
    const done = () => {
      closing = false;
      menu.close();
      if (window.gsap) gsap.set([menu, ...links], { clearProps: 'all' });
      then?.();
    };
    if (!moving()) return done();
    closing = true;
    gsap.fromTo(menu, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${origin()})` }, { clipPath: `circle(0px at ${origin()})`, duration: 0.55, ease: 'power3.inOut', overwrite: true, onComplete: done });
  };
  const dismiss = () => { audio.play('menu-fechar'); close(); };

  opener.addEventListener('click', open);
  links.forEach((a, i) => a.addEventListener('click', e => {
    e.preventDefault();
    audio.play('pagina');
    close(() => travel(sections[i]));
  }));
  $('[data-close]', menu).addEventListener('click', dismiss);
  menu.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
}
