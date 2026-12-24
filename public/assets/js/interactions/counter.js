export function diff(start, now) {
  const add = n => {
    const d = new Date(start);
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    d.setDate(Math.min(start.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    return d;
  };
  if (now < start) return [0, 0, 0, 0, 0, 0];
  let m = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth();
  if (add(m) > now) m--;
  const s = Math.floor((now - add(m)) / 1000);
  return [Math.floor(m / 12), m % 12, Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}

const LABELS = ['anos', 'meses', 'dias', 'horas', 'minutos', 'segundos'];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const digit = n => `<span class="digit"><i>${n}</i></span>`;

/** countUp(valores, pintar, fim) pode assumir a primeira aparição; devolve false se não for animar. */
export function initCounter(el, dial, countUp = () => false) {
  el.innerHTML = LABELS.map(label => `<div><b></b>${label}</div>`).join('');
  const boxes = [...el.querySelectorAll('b')], ticks = [...dial.querySelectorAll('path')];
  const start = new Date(el.dataset.counter);
  let timer, shown = false, counting = false;

  const paint = values => boxes.forEach((box, i) => {
    box.dataset.value = values[i];
    box.innerHTML = [...String(values[i])].map(digit).join('');
  });
  // No dia a dia, só o algarismo que mudou rola; os outros ficam parados.
  const roll = (box, value) => {
    const text = String(value), old = box.dataset.value;
    if (old === text) return;
    box.dataset.value = text;
    if (calm() || old?.length !== text.length) { box.innerHTML = [...text].map(digit).join(''); return; }
    [...text].forEach((n, i) => {
      if (n === old[i]) return;
      const fresh = document.createElement('span');
      fresh.className = 'digit roll';
      fresh.innerHTML = `<i>${n}</i><i aria-hidden="true">${old[i]}</i>`;
      fresh.addEventListener('animationend', e => { if (e.animationName === 'digit-out') e.target.remove(); });
      box.children[i].replaceWith(fresh);
    });
  };
  const tick = () => {
    const values = diff(start, new Date());
    boxes.forEach((box, i) => roll(box, values[i]));
    ticks.forEach((path, i) => path.classList.toggle('lit', i <= values[5]));
  };
  const run = () => {
    counting = false;
    clearInterval(timer);
    tick();
    timer = setInterval(tick, 1000);
  };

  paint(diff(start, new Date()));
  new IntersectionObserver(([entry]) => {
    clearInterval(timer);
    if (!entry.isIntersecting || counting) return;
    if (!shown) {
      shown = true;
      counting = countUp(diff(start, new Date()), paint, run);
      if (counting) return;
    }
    run();
  }, { threshold: 0.3 }).observe(el);
}
