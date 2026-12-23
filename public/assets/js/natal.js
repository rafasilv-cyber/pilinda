export function initTree(section, sfx = window.appSfx) {
  const box = section.querySelector('dialog');
  const img = box.querySelector('img');
  const total = section.querySelectorAll('.ball').length;
  const moving = () => window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveal = () => {
    if (!moving()) return;
    const tree = section.querySelector('.tree');
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from(section.querySelector('.tree-kicker'), { opacity: 0, y: 18, duration: 0.5 })
      .from(section.querySelector('h2'), { opacity: 0, y: 28, duration: 0.8 }, '-=0.2')
      .from(section.querySelector('.tree-intro'), { opacity: 0, y: 16, duration: 0.55 }, '-=0.4')
      .from(tree.querySelector('.star'), { opacity: 0, scale: 0, rotation: -24, duration: 0.8 }, '-=0.1')
      .from(tree.querySelectorAll('.ball'), { opacity: 0, scale: 0.2, y: -42, rotation: 18, stagger: 0.08, duration: 0.65 }, '-=0.25')
      .from(tree.querySelectorAll('.present'), { opacity: 0, y: 32, scale: 0.7, stagger: 0.12, duration: 0.6 }, '-=0.3');
  };
  window.addEventListener('tree:reveal', reveal, { once: true });
  section.querySelectorAll('[data-msg]').forEach(button => button.addEventListener('click', () => {
    const { title, msg, src } = button.dataset;
    if (button.classList.contains('star')) sfx?.star();
    else if (button.classList.contains('present')) sfx?.gift();
    else sfx?.ornament();
    img.hidden = !src;
    if (src) img.src = src;
    img.alt = title;
    box.querySelector('h3').textContent = title;
    box.querySelector('p').textContent = msg;
    button.classList.add('seen');
    const seen = section.querySelectorAll('.ball.seen').length;
    if (seen) {
      section.querySelector('output').textContent = seen === total ? 'Você abriu todas. Agora toque na estrela.' : `${seen} de ${total} lembranças abertas`;
      if (seen === total && !section.classList.contains('complete')) {
        section.classList.add('complete');
        sfx?.complete();
      }
    }
    box.showModal();
  }));
  box.querySelector('button').onclick = () => { sfx?.ui(); box.close(); };
  box.onclick = e => { if (e.target === box) box.close(); };
}
