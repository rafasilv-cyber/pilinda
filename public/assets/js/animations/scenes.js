import { $, $$, moving } from '../core/env.js';
import { split } from '../effects/text.js';
import { audio } from '../audio/manager.js';
import { travel } from '../transitions/veil.js';
import { film } from './film.js';

/** Foto ainda no banho de revelação */
export const UNDEVELOPED = 'sepia(1) brightness(1.9) contrast(0.6)';
export const DEVELOPED = 'sepia(0) brightness(1) contrast(1)';

/** O contador sobe do zero; devolve true quando assume a escrita dos números. */
export function countUp(values, paint, done) {
  if (!moving()) return false;
  const state = { t: 0 };
  gsap.to(state, { t: 1, duration: 1.9, ease: 'power3.out', onUpdate: () => paint(values.map(v => Math.round(v * state.t))), onComplete: done });
  return true;
}

export function initScenes() {
  $('[data-begin]').addEventListener('click', openBook);
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // matchMedia desfaz e recria tudo quando a tela muda de faixa: nada fica duplicado
  gsap.matchMedia().add({ wide: '(min-width: 800px)', small: '(max-width: 799px)', calm: '(prefers-reduced-motion: reduce)' }, ({ conditions: { wide, calm } }) => {
    if (calm) return undefined;
    // Na ordem da página, para as medidas de rolagem saírem certas
    cover(wide);
    const cleanFilm = film();
    dividers(wide);
    headings();
    counter();
    gallery(wide);
    ScrollTrigger.sort();
    return cleanFilm;
  });
  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

function dividers(wide) {
  $$('[data-divider]').forEach(divider => {
    const wire = $('.garland', divider);
    gsap.timeline({ scrollTrigger: { trigger: divider, start: 'top 86%' } })
      .from(wire, { yPercent: -130, duration: 1.7, ease: 'elastic.out(1, 0.55)' })
      .from($('.divider-symbol', divider), { scale: 0, rotation: -180, duration: 1, ease: 'back.out(2)' }, 0.3)
      .from($('strong', divider), { clipPath: 'inset(-10% 50% -20% 50%)', opacity: 0, duration: 1.3, ease: 'power3.out' }, 0.35)
      .from($('small', divider), { opacity: 0, y: 12, duration: 0.9, ease: 'power2.out' }, 0.75);
    gsap.fromTo($('.divider-copy', divider), { y: wide ? 34 : 18 }, { y: wide ? -34 : -18, ease: 'none', scrollTrigger: { trigger: divider, scrub: true } });
  });
}

function cover(wide) {
  const section = $('.cover');
  gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 60%' }, defaults: { ease: 'expo.out' } })
    .from('.cover-table', { y: 150, rotationX: 34, transformPerspective: 1500, opacity: 0, duration: 1.8, clearProps: 'all' })
    .from('.print', { x: i => (i % 2 ? 260 : -260), y: 120, rotation: i => (i % 2 ? 50 : -50), opacity: 0, duration: 1.7, stagger: 0.12 }, 0.25)
    .from('.corner', { opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power1.out' }, 0.7)
    .from('.foil-text', { opacity: 0, y: 26, duration: 1.2 }, 0.6)
    .to('.foil-text', { backgroundPosition: '0% 0%', duration: 2.2, ease: 'power2.inOut' }, 0.9)
    .from('.book-cover .script', { clipPath: 'inset(-20% 110% -20% -10%)', duration: 1.3, ease: 'power2.inOut', clearProps: 'clipPath' }, 0.9)
    .from('.book-cover .foto', { scale: 0.82, rotation: 11, opacity: 0, duration: 1.3 }, 1)
    .from('.cover-phrase, .since, .book-cover .btn', { opacity: 0, y: 20, duration: 1, stagger: 0.13, clearProps: 'opacity,transform' }, 1.3);
  gsap.fromTo('.cover-light', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: section, scrub: true } });
  if (wide) gsap.fromTo('.prints', { y: 80 }, { y: -80, ease: 'none', scrollTrigger: { trigger: section, scrub: 1 } });
}

/** "Começar a experiência": a capa abre antes de a mesa do álbum aparecer. */
function openBook(event) {
  event.preventDefault();
  const album = $('#album');
  audio.play('pagina');
  if (!moving()) return travel(album);
  gsap.timeline()
    .to('.book-cover', { rotationY: -112, duration: 1.05, ease: 'power2.inOut', overwrite: true })
    .add(() => album.scrollIntoView({ behavior: 'smooth' }), 0.55)
    .set('.book-cover', { clearProps: 'transform' }, 2.8);
}

function headings() {
  $$('.section-head, .film-title').forEach(head => {
    const title = $('h2', head);
    const tl = gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 84%' } });
    if ('split' in title.dataset) tl.from(split(title), { yPercent: 118, rotation: 5, duration: 1.25, stagger: 0.11, ease: 'expo.out' });
    else tl.from(title, { opacity: 0, scale: 0.9, y: 18, duration: 1.5, ease: 'power3.out' });
    tl.fromTo($$('.flourish path:not(.gem)', head), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' }, 0.35)
      .from($$('.flourish .gem', head), { scale: 0, rotation: 180, transformOrigin: '50% 50%', duration: 0.9, ease: 'back.out(2.5)' }, 0.35);
  });
  gsap.from('.book', { y: 90, rotationX: 18, transformPerspective: 1400, opacity: 0, duration: 1.5, ease: 'expo.out', clearProps: 'all', scrollTrigger: { trigger: '.album', start: 'top 55%' } });
}

function counter() {
  gsap.from('.counter-grid > div', { opacity: 0, y: 46, duration: 1.1, stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: '.counter-grid', start: 'top 82%' } });
  gsap.fromTo('.dial', { rotation: -38, scale: 0.86 }, { rotation: 0, scale: 1, ease: 'power1.out', scrollTrigger: { trigger: '.counter', start: 'top bottom', end: 'center center', scrub: 1 } });
}

function gallery(wide) {
  const items = $$('.grid button'), photo = item => $('.foto-img img', item);
  gsap.set(items, { opacity: 0, y: wide ? 90 : 46, rotation: i => (i % 2 ? 7 : -7), scale: 0.92 });
  gsap.set(items.map(photo), { filter: UNDEVELOPED });
  ScrollTrigger.batch(items, {
    start: 'top 92%', once: true,
    onEnter: group => {
      gsap.to(group, { opacity: 1, y: 0, rotation: 0, scale: 1, duration: 1.2, stagger: 0.1, ease: 'expo.out', clearProps: 'opacity,transform' });
      gsap.to(group.map(photo), { filter: DEVELOPED, duration: 2, delay: 0.25, stagger: 0.1, ease: 'power2.out', clearProps: 'filter' });
    },
  });
  gsap.from('.filters .btn', { opacity: 0, y: 18, stagger: 0.08, duration: 0.8, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: '.filters', start: 'top 90%' } });
}
