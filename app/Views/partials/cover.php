<?php use App\Core\View as V; ?>
<?php $soltas = array_slice($c['galeria']['Nath'], 0, 4); ?>
<section class="cover" id="capa" data-mood="snow">
  <div class="cover-light" aria-hidden="true"></div>
  <div class="cover-table">
    <div class="prints" aria-hidden="true"><?php foreach ($soltas as $foto): ?><span class="print"><?= V::img($foto, true, '220px', '') ?></span><?php endforeach ?></div>
    <div class="book-stand" data-tilt="7">
      <i class="book-block" aria-hidden="true"></i>
      <i class="book-ribbon" aria-hidden="true"></i>
      <div class="book-cover">
        <svg class="foil" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0.500" y="0.500" width="99" height="99"/></svg>
        <?php foreach (['tl', 'tr', 'bl', 'br'] as $canto): ?><svg class="corner <?= $canto ?>" viewBox="0 0 60 60" aria-hidden="true"><path d="M4 56V20C4 9 9 4 20 4h36M12 56V26c0-9 5-14 14-14h30M12 12c10 2 14 8 13 16-6 1-11-3-9-9s12-8 20-3M12 12c2 10 8 14 16 13"/></svg><?php endforeach ?>
        <h2 class="foil-text"><?= V::e($c['capa']['titulo']) ?></h2>
        <p class="script"><?= V::e($c['nome']) ?></p>
        <?= V::foto($c['capa']['foto'], 'framed mounted', false) ?>
        <p class="cover-phrase"><?= V::e($c['capa']['frase']) ?></p>
        <p class="since">Desde <?= (new DateTimeImmutable($c['inicio']))->format('d/m/Y') ?></p>
        <a class="btn gold" href="#album" data-begin data-sfx="none"><?= V::e($c['capa']['botao']) ?></a>
      </div>
    </div>
  </div>
</section>
