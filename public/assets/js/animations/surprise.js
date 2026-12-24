import { $, $$, moving } from '../core/env.js';
import { split } from '../effects/text.js';
import { audio } from '../audio/manager.js';
import { burst, burstFrom } from '../effects/atmosphere.js';
import { DEVELOPED, UNDEVELOPED } from './scenes.js';

export function initSurprise(button, reveal) {
  let opened = false;
  const showLetter = () => {
    button.hidden = true;
    reveal.hidden = false;
    reveal.focus({ preventScroll: true });
    window.ScrollTrigger?.refresh();
  };
  button.addEventListener('click', () => {
    if (opened) return;
    opened = true;
    audio.duck(0.4, 3.2);
    audio.play('surpresa');
    if (!moving()) return showLetter();
    openBox(button).eventCallback('onComplete', () => {
      gsap.set('.surprise .section-head', { display: 'none' });
      showLetter();
      readLetter(reveal);
    });
  });
}

function openBox(button) {
  const box = $('.gift-box', button), lid = $('.gift-lid', button), size = box.offsetWidth;
  const mouth = $('.gift-glow', button); // a boca da caixa, de onde sai a luz
  button.classList.add('opening-now');
  gsap.set(lid, { transition: 'none' });
  gsap.set(box, { rotationX: -17, rotationY: -36 });
  return gsap.timeline()
    .to(['.surprise .section-head', $('.gift-label', button)], { opacity: 0, y: -16, duration: 0.5 }, 0)
    .to(box, { rotationX: -22, rotationY: -40, duration: 0.6, ease: 'power2.out' }, 0)
    .to($('.gift-stage', button), { keyframes: { rotation: [0, -2.5, 2.5, -2, 2, 0] }, duration: 0.55 }, 0.05)
    // o laço se desfaz
    .to($('.bow', button), { scaleY: 0.12, scaleX: 1.5, opacity: 0, transformOrigin: '50% 100%', duration: 0.45, ease: 'power2.in' }, 0.25)
    // a tampa sobe e a luz escapa
    .to(lid, { y: -size * 1.1, rotationZ: -20, rotationX: 24, duration: 1.2, ease: 'power3.out' }, 0.62)
    .to(lid, { x: -size * 1.5, y: size * 0.2, rotationZ: -105, opacity: 0, duration: 1, ease: 'power2.in' }, 1.55)
    .to($('.gift-glow', button), { opacity: 1, duration: 0.5 }, 0.62)
    .fromTo($('.gift-beam', button), { scaleY: 0.1, scaleX: 0.5 }, { scaleY: 1, scaleX: 1, opacity: 1, duration: 1.3, ease: 'power3.out' }, 0.7)
    .add(() => burstFrom(mouth, { count: 70, power: 520, spread: 1.5, gravity: 170, size: 12 }), 0.75)
    .add(() => burstFrom(mouth, { count: 40, power: 360, spread: 2.2, gravity: 60, size: 8 }), 1.35)
    .to($('.gift-stage', button), { y: 110, scale: 0.7, opacity: 0, duration: 0.8, ease: 'power2.in' }, 2.3)
    .to('.surprise-light', { opacity: 0.4, duration: 1 }, 2.1);
}

/** Cada trecho da carta aparece no ritmo da leitura, conforme a rolagem. */
function readLetter(reveal) {
  const letter = $('.letter', reveal), photo = $('.foto', letter), signature = $('.signature', letter);
  const when = (trigger, start = 'top 84%') => ({ trigger, start, once: true });
  $('.surprise').scrollIntoView({ behavior: 'smooth' });
  audio.play('carta', { gain: 0.8 });
  // As medidas de rolagem dos trechos são feitas antes de a folha se mover
  gsap.from($('h3', letter), { clipPath: 'inset(-20% 110% -20% -10%)', duration: 1.5, delay: 0.8, ease: 'power2.inOut', clearProps: 'clipPath' });
  $$('.letter-text', letter).forEach((p, i) => {
    const words = split(p);
    words.forEach(w => { w.parentNode.style.overflow = 'visible'; });
    gsap.from(words, { opacity: 0, y: 9, duration: 0.9, stagger: 0.045, delay: i ? 0.3 : 1.5, ease: 'power2.out', scrollTrigger: when(p) });
  });
  gsap.from(photo, { opacity: 0, y: 70, rotation: 9, scale: 0.88, duration: 1.5, ease: 'expo.out', scrollTrigger: when(photo) });
  gsap.fromTo($('img', photo), { filter: UNDEVELOPED }, { filter: DEVELOPED, duration: 2.6, delay: 0.4, clearProps: 'filter', scrollTrigger: when(photo) });
  gsap.from($$('span', signature), { clipPath: 'inset(-30% 110% -30% -10%)', duration: 1.7, stagger: 1.2, ease: 'power1.inOut', clearProps: 'clipPath', scrollTrigger: when(signature, 'top 90%') });
  ending(reveal);
  gsap.from(letter, { y: 260, rotationX: -48, scale: 0.72, opacity: 0, transformPerspective: 1200, transformOrigin: '50% 0', duration: 1.7, ease: 'expo.out', clearProps: 'transform,opacity' });
}

/** Encerramento: escurece, a estrela acende e a última frase chega palavra por palavra. */
function ending(reveal) {
  const scene = $('.ending', reveal), star = $('.ending-star', scene);
  const embers = () => {
    for (let i = 0; i < 5; i++) setTimeout(() => burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * 0.95, { count: 9, power: 260, spread: 0.7, gravity: -30, size: 7 }), i * 420);
  };
  const enter = () => { audio.duck(0.55, 3); audio.play('final'); };
  gsap.timeline({ scrollTrigger: { trigger: scene, start: 'top 45%', once: true, onEnter: enter } })
    .from(star, { scale: 0, rotation: -180, opacity: 0, duration: 1.8, ease: 'expo.out', clearProps: 'transform,opacity' })
    .add(() => burstFrom(star, { count: 34, power: 190, gravity: -14, size: 8 }), 0.35)
    .from(split($('.closing', scene)), { yPercent: 118, opacity: 0, duration: 1.7, stagger: 0.17, ease: 'expo.out' }, 0.6)
    .fromTo($$('.flourish path:not(.gem)', scene), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' }, 1.9)
    .add(embers, 2.2);
}
