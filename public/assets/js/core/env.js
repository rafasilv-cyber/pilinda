export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const still = matchMedia('(prefers-reduced-motion: reduce)');
/** Só anima se o GSAP carregou e a pessoa não pediu movimento reduzido. */
export const moving = () => Boolean(window.gsap) && !still.matches;
export const hover = matchMedia('(hover: hover) and (pointer: fine)');

/** Preferências no navegador; em modo privado o site funciona sem elas. */
export const store = (area, key) => ({
  read(fallback) {
    try { return { ...fallback, ...JSON.parse(window[area].getItem(key)) }; } catch { return { ...fallback }; }
  },
  write(value) {
    try { window[area].setItem(key, JSON.stringify(value)); } catch { /* sem armazenamento */ }
  },
});
