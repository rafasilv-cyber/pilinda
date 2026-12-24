<?php use App\Core\View as V; ?>
<?php [$class, $titulo, $subtitulo, $simbolo] = $faixa; ?>
<div class="christmas-divider divider-<?= V::e($class) ?>" data-divider>
  <div class="garland" aria-hidden="true"><i></i><i></i></div>
  <div class="divider-copy">
    <span class="divider-symbol" aria-hidden="true"><?= V::e($simbolo) ?></span>
    <strong><?= V::e($titulo) ?></strong><small><?= V::e($subtitulo) ?></small>
  </div>
</div>
