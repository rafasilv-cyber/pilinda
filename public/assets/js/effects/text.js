/** Separa o texto em palavras com máscara. Os espaços continuam no texto, então a leitura não muda. */
export function split(el) {
  if (!el.dataset.ready) {
    el.dataset.ready = '1';
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((word, i) => {
      const mask = document.createElement('span'), inner = document.createElement('span');
      mask.className = 'w';
      inner.textContent = word;
      inner.style.setProperty('--wi', i);
      mask.append(inner);
      el.append(mask, i < words.length - 1 ? ' ' : '');
    });
  }
  return [...el.querySelectorAll('.w > span')];
}
