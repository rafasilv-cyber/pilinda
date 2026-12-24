import { $ } from './core/env.js';
import { audio } from './audio/manager.js';
import { initPlayer } from './audio/player.js';
import { initAtmosphere } from './effects/atmosphere.js';
import { initTilt } from './effects/tilt.js';
import { initTree } from './interactions/tree.js';
import { initAlbum } from './interactions/album.js';
import { initCounter } from './interactions/counter.js';
import { initGallery } from './interactions/gallery.js';
import { initChapters } from './interactions/chapters.js';
import { initOpening } from './animations/opening.js';
import { revealTree } from './animations/tree.js';
import { initScenes, countUp } from './animations/scenes.js';
import { initSurprise } from './animations/surprise.js';

const tree = $('[data-tree-section]');
initOpening(initPlayer($('[data-player]')), () => revealTree(tree));
initAtmosphere();
initTree(tree);
initAlbum($('[data-book]'));
initCounter($('[data-counter]'), $('.dial'), countUp);
initGallery($('.gallery'));
initSurprise($('[data-gift]'), $('[data-letter]'));
initScenes();
initTilt();
initChapters();

// Som padrão de toque. data-sfx troca o som; "none" indica que o módulo já cuida dele.
document.addEventListener('click', event => {
  const control = event.target.closest('button, a[href]');
  if (!control || control.dataset.sfx === 'none') return;
  audio.play(control.dataset.sfx || 'clique');
});

// Os efeitos só começam a baixar depois que a página está pronta.
const idle = window.requestIdleCallback ?? (fn => setTimeout(fn, 600));
if (document.readyState === 'complete') idle(() => audio.preload());
else addEventListener('load', () => idle(() => audio.preload()), { once: true });
