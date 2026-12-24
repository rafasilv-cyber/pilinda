<?php use App\Core\View as V; ?>
<section class="surprise" id="surpresa" data-mood="snow">
  <div class="surprise-light" aria-hidden="true"></div>
  <header class="section-head"><h2><?= V::e($c['titulos']['surpresa']) ?></h2><?php V::part('flourish') ?></header>
  <button class="gift" data-gift data-sfx="none">
    <span class="gift-stage" aria-hidden="true">
      <i class="gift-floor"></i><i class="gift-beam"></i>
      <span class="gift-box">
        <i class="face back"></i><i class="face left"></i><i class="gift-glow"></i><i class="face right"></i><i class="face front"></i>
        <span class="gift-lid"><i class="lid back"></i><i class="lid left"></i><i class="lid right"></i><i class="lid front"></i><i class="lid top"></i><span class="gift-bow"><?php V::part('bow') ?></span></span>
      </span>
    </span>
    <span class="gift-label"><?= V::e($c['final']['botao']) ?></span>
  </button>
  <div class="reveal" data-letter hidden tabindex="-1">
    <article class="letter">
      <h3 class="script"><?= V::e($c['final']['titulo']) ?></h3>
      <?php foreach ($c['final']['paragrafos'] as $t): ?><p class="letter-text" data-split="fade"><?= V::e($t) ?></p><?php endforeach ?>
      <?= V::foto($c['final']['foto'], 'framed taped') ?>
      <p class="script signature"><span><?= V::e($c['final']['assinatura']) ?>,</span><br><span><?= V::e($c['de']) ?></span></p>
    </article>
    <div class="ending"><i class="ending-star" aria-hidden="true"></i><p class="closing" data-split><?= V::e($c['final']['encerramento']) ?></p><?php V::part('flourish') ?></div>
  </div>
</section>
