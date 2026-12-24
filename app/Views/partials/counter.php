<?php use App\Core\View as V; ?>
<section class="counter" id="contador" data-mood="dust">
  <svg class="dial" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="196"/><circle cx="200" cy="200" r="168"/><?php for ($t = 0; $t < 60; $t++): ?><path d="M200 <?= $t % 5 ? 14 : 10 ?>V<?= $t % 5 ? 22 : 28 ?>" transform="rotate(<?= $t * 6 ?> 200 200)"/><?php endfor ?></svg>
  <header class="section-head"><h2><?= V::e($c['titulos']['contador']) ?></h2><?php V::part('flourish') ?></header>
  <div class="counter-grid" data-counter="<?= V::e($c['inicio']) ?>" role="timer" aria-live="off"></div>
</section>
