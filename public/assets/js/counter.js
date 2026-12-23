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

export function initCounter(el) {
  const labels = ['anos', 'meses', 'dias', 'horas', 'minutos', 'segundos'];
  el.innerHTML = labels.map(l => `<div><b></b>${l}</div>`).join('');
  const nums = el.querySelectorAll('b');
  const tick = () => diff(new Date(el.dataset.counter), new Date()).forEach((v, i) => { nums[i].textContent = v; });
  tick();
  let timer;
  new IntersectionObserver(([entry]) => {
    clearInterval(timer);
    if (entry.isIntersecting) { tick(); timer = setInterval(tick, 1000); }
  }).observe(el);
}
