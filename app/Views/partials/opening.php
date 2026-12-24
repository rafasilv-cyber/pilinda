<?php use App\Core\View as V; ?>
<div class="opening" data-opening>
  <div class="opening-light" aria-hidden="true"></div>
  <h1 data-opening-title><?= V::e($c['abertura']['frase']) ?></h1>
  <div class="envelope" data-envelope aria-hidden="true">
    <i class="env-shadow"></i>
    <div class="env-3d">
      <i class="env-back"></i>
      <div class="env-letter"><span><?= V::e($c['nome']) ?></span></div>
      <i class="env-side"></i><i class="env-side right"></i><i class="env-front"></i>
      <i class="flap-shadow"></i>
      <div class="env-flap"><i class="flap-out"></i><i class="flap-in"></i></div>
      <div class="seal"><i>♥</i><i>♥</i></div>
    </div>
  </div>
  <button class="btn gold" data-open data-sfx="none"><?= V::e($c['abertura']['botao']) ?></button>
  <small>Aumente o som: a música começa ao abrir.</small>
  <div class="opening-bloom" aria-hidden="true"></div>
</div>
