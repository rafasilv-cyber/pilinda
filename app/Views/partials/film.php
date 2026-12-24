<?php use App\Core\View as V; ?>
<section class="retro" id="filme" data-mood="film" data-film>
  <header class="film-title"><i class="projector" aria-hidden="true"></i><h2 data-split><?= V::e($c['titulos']['retro']) ?></h2><?php V::part('flourish') ?></header>
  <div class="film" style="--n:<?= count($c['retro']) ?>">
    <div class="film-stage">
      <?php foreach ($c['retro'] as [$titulo, $texto, $foto]): ?>
      <article class="scene">
        <i class="scene-bg" aria-hidden="true" style="background-image:url('<?= V::asset(V::variant($foto, 'blur')) ?>')"></i>
        <?= V::foto($foto, 'scene-photo', true, '(max-width: 799px) 80vw, 480px') ?>
        <div class="scene-copy"><h3 data-split><?= V::e($titulo) ?></h3><p><?= V::e($texto) ?></p></div>
      </article>
      <?php endforeach ?>
      <i class="film-grain" aria-hidden="true"></i>
      <nav class="film-reel" aria-label="<?= V::e($c['titulos']['retro']) ?>"><?php foreach ($c['retro'] as [$titulo]): ?><button data-scene data-sfx="passar" aria-label="<?= V::e($titulo) ?>"><i></i></button><?php endforeach ?></nav>
    </div>
  </div>
</section>
