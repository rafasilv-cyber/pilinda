const moving = () => window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initScenes() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const ok = '(prefers-reduced-motion: no-preference)';
  // matchMedia desfaz e recria as animações quando a tela muda
  gsap.matchMedia().add({ wide: `(min-width: 800px) and ${ok}`, small: `(max-width: 799px) and ${ok}` }, ({ conditions: { wide } }) => {
    gsap.utils.toArray('.cover, .album, .counter, .gallery, .surprise').forEach(section => {
      gsap.from(section.querySelector('h2'), {
        opacity: 0,
        y: 32,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 82%' },
      });
    });
    gsap.utils.toArray('.christmas-divider').forEach(divider => {
      gsap.from(divider.querySelectorAll('.divider-symbol, .divider-copy'), {
        opacity: 0,
        y: 18,
        scale: 0.9,
        stagger: 0.08,
        duration: 0.7,
        ease: 'back.out(1.4)',
        scrollTrigger: { trigger: divider, start: 'top 88%' },
      });
      gsap.from(divider.querySelectorAll('.divider-line'), {
        scaleX: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: divider, start: 'top 88%' },
      });
    });
    gsap.utils.toArray('.scene').forEach((scene, i) => {
      const side = i % 2 ? 1 : -1;
      gsap.timeline({ scrollTrigger: { trigger: scene, start: 'top 70%' }, defaults: { opacity: 0, ease: 'power3.out' } })
        .from(scene.querySelector('.foto'), { x: wide ? 90 * side : 0, y: wide ? 0 : 28, rotate: wide ? 4 * side : 0, duration: wide ? 1.2 : 0.7 })
        .from(scene.querySelectorAll(':scope > div > *'), { y: wide ? 36 : 16, stagger: 0.2, duration: 0.7 }, '-=0.4');
      if (wide) gsap.fromTo(scene.querySelector('img'), { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: scene, scrub: true } });
    });
    gsap.set('.grid button', { opacity: 0, y: wide ? 40 : 18 });
    ScrollTrigger.batch('.grid button', { onEnter: els => gsap.to(els, { opacity: 1, y: 0, stagger: 0.08 }) });
  });
}

export function initGift(button, letter) {
  const reveal = () => {
    button.hidden = true;
    letter.hidden = false;
    letter.focus({ preventScroll: true });
    if (moving()) gsap.from([letter, ...letter.children], { opacity: 0, y: 40, duration: 1, stagger: 0.35 });
    window.ScrollTrigger?.refresh();
  };
  button.onclick = () => {
    window.appSfx?.gift();
    if (!moving()) return reveal();
    gsap.to(button, { keyframes: { rotate: [0, -5, 5, -3, 0] }, duration: 0.7, onComplete: reveal });
  };
}
