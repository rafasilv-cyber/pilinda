import { $, $$, hover, moving } from '../core/env.js';
import { audio } from '../audio/manager.js';
import { burstFrom } from '../effects/atmosphere.js';

/** onOpen roda no toque (libera o áudio); onReveal quando o conteúdo aparece. */
export function initOpening(onOpen, onReveal) {
  const scene = $('[data-opening]'), button = $('[data-open]'), envelope = $('[data-envelope]');
  const body = $('.env-3d', envelope), light = $('.opening-light', scene);
  let started = false, revealed = false;

  // O envelope e a luz de vela acompanham o ponteiro
  const look = e => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    gsap.to(body, { rotationY: x * 22, rotationX: -y * 16, duration: 1.2, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(light, { x: x * innerWidth * 0.35, y: y * innerHeight * 0.35, duration: 1.8, ease: 'power2.out', overwrite: 'auto' });
  };
  if (moving() && hover.matches) scene.addEventListener('pointermove', look);

  const reveal = () => {
    if (revealed) return;
    revealed = true;
    $('main').inert = false;
    document.body.classList.remove('locked');
    document.documentElement.classList.replace('site-locked', 'site-scroll');
    onReveal();
  };
  const finish = () => {
    reveal();
    scene.classList.add('gone');
  };

  const story = () => {
    const flap = $('.env-flap', envelope), letter = $('.env-letter', envelope), seal = $('.seal', envelope);
    const [left, right] = $$('i', seal), bloom = $('.opening-bloom', scene);
    gsap.set(letter, { z: 2 });
    gsap.set(flap, { z: 6 });
    gsap.set(seal, { z: 8 });
    return gsap.timeline({ onComplete: finish })
      .to([$('h1', scene), button, $('small', scene)], { opacity: 0, y: i => (i ? 24 : -40), duration: 0.6, stagger: 0.05, ease: 'power2.in' }, 0)
      .to(body, { rotationX: 0, rotationY: 0, duration: 0.6, overwrite: true }, 0)
      // o lacre se parte
      .to(seal, { keyframes: { rotation: [0, -4, 4, -2, 0] }, duration: 0.28 }, 0)
      .add(() => burstFrom(seal, { count: 16, power: 170 }), 0.2)
      .to(left, { x: -46, y: 90, rotation: -70, duration: 0.8, ease: 'power2.in' }, 0.25)
      .to(right, { x: 54, y: 104, rotation: 84, duration: 0.85, ease: 'power2.in' }, 0.25)
      .to([left, right], { opacity: 0, duration: 0.3 }, 0.75)
      // a aba abre
      .add(() => audio.play('envelope'), 0.55)
      .to(envelope, { y: () => innerHeight * 0.09, scale: 1.08, duration: 1.3, ease: 'power2.inOut' }, 0.35)
      .to($('.flap-shadow', envelope), { opacity: 0, duration: 0.35 }, 0.6)
      .to(flap, { rotationX: 180, duration: 0.95, ease: 'power2.inOut' }, 0.6)
      .set(flap, { z: 0.5 }, 1.12)
      // a carta sobe e a câmera entra nela
      .add(() => audio.play('carta'), 1.35)
      .to(letter, { yPercent: -50, rotation: -1.5, duration: 1.05, ease: 'power3.out' }, 1.35)
      .add(() => audio.play('brilho'), 2.2)
      .to(envelope, { scale: 2.5, y: () => innerHeight * 0.42, duration: 1.35, ease: 'power3.in' }, 2.35)
      .fromTo(bloom, { scale: 0.2, opacity: 0 }, { scale: 5, opacity: 1, duration: 1.25, ease: 'power2.in', immediateRender: false }, 2.5)
      .add(reveal, 3.6)
      .to(scene, { opacity: 0, duration: 1.1, ease: 'power1.inOut' }, 3.7);
  };

  const start = () => {
    if (started) return;
    started = true;
    button.disabled = true;
    scene.removeEventListener('pointermove', look);
    audio.play('lacre');
    onOpen();
    if (!moving()) return finish();
    // As entradas em CSS terminam aqui: a partir de agora quem move é a linha do tempo
    $$('h1, .btn, small, .envelope', scene).forEach(el => { el.style.animation = 'none'; });
    const timeline = story();
    scene.classList.add('opening-now');
    setTimeout(() => scene.addEventListener('click', () => timeline.timeScale(5), { once: true }), 300); // toque adianta
  };
  button.addEventListener('click', start);
  envelope.addEventListener('click', start);
}
