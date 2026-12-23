import { initCounter } from './counter.js';
import { initPlayer } from './player.js';
import { initAlbum } from './album.js';
import { initGallery } from './gallery.js?v=2';
import { initScenes, initGift } from './animations.js';

import { initTree } from './natal.js';
import { initSfx } from './sfx.js';

const $ = s => document.querySelector(s);
const sfx = initSfx();
window.appSfx = sfx;
const startMusic = initPlayer($('[data-player]'));
initAlbum($('[data-book]'));
initCounter($('[data-counter]'));
initGallery($('.gallery'));
initScenes();
initTree($('.tree-section'), sfx);
initGift($('[data-gift]'), $('[data-letter]'));
window.lucide?.createIcons();

document.addEventListener('click', event => {
  const control = event.target.closest('.btn, [data-toggle], [data-min]');
  if (!control || control.matches('[data-open]') || control.closest('.tree-section')) return;
  sfx.ui();
});

$('[data-open]').addEventListener('click', e => {
  e.currentTarget.disabled = true;
  sfx.open();
  startMusic();
  $('[data-opening]').classList.add('open');
  const wait = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1900;
  setTimeout(() => {
    $('[data-opening]').classList.add('gone');
    $('main').inert = false;
    document.body.classList.remove('locked');
    document.documentElement.classList.remove('site-locked');
    document.documentElement.classList.add('site-scroll');
    window.dispatchEvent(new Event('tree:reveal'));
    if (window.gsap && wait) gsap.from('.book-cover > *', { opacity: 0, y: 22, stagger: 0.12, duration: 0.8, clearProps: 'all' });
  }, wait);
}, { once: true });
