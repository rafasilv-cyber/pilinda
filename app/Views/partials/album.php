<?php use App\Core\View as V; ?>
<section id="album" class="album" data-mood="dust">
  <header class="section-head"><h2 data-split><?= V::e($c['titulos']['album']) ?></h2><?php V::part('flourish') ?></header>
  <div class="book" data-book tabindex="0" role="group" aria-label="<?= V::e($c['titulos']['album']) ?>">
  <?php foreach ($c['album'] as $num => $p): ?>
    <article class="page <?= V::e($p['layout']) ?>"><div>
      <?php if (in_array($p['layout'], ['dedicatoria', 'fim'], true)): V::part('flourish'); endif ?>
      <h3><?= V::e($p['titulo']) ?></h3>
      <?php if (!empty($p['fotos'])): ?><div class="photos"><?php foreach ($p['fotos'] as $f) echo V::foto($f, 'framed taped'); ?></div><?php endif ?>
      <?php if (!empty($p['texto'])): ?><p><?= V::e($p['texto']) ?></p><?php endif ?>
      <?php if (!empty($p['itens'])): ?><ul><?php foreach ($p['itens'] as $k => $item): ?><li style="--k:<?= $k ?>"><?= V::e($item) ?></li><?php endforeach ?></ul><?php endif ?>
      <?php if ($p['layout'] === 'carta'): ?><p class="script"><?= V::e($c['de']) ?></p><?php endif ?>
      <?php if (in_array($p['layout'], ['dedicatoria', 'fim'], true)): V::part('flourish'); endif ?>
    </div><span class="folio" aria-hidden="true"><?= $num + 1 ?></span></article>
  <?php endforeach ?>
  </div>
  <nav class="book-nav">
    <button class="btn" data-prev data-sfx="none"><?= V::icon('left') ?>Voltar</button>
    <div class="book-page"><output data-page></output><i data-page-bar aria-hidden="true"></i></div>
    <button class="btn" data-next data-sfx="none">Avançar<?= V::icon('right') ?></button>
  </nav>
</section>
