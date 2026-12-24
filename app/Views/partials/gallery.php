<?php use App\Core\View as V; ?>
<?php
// A mesma foto pode estar em mais de uma categoria: aparece uma vez só.
$unicas = [];
foreach ($c['galeria'] as $cat => $fotos) {
    foreach ($fotos as $foto) {
        $unicas[$foto['src']]['foto'] ??= $foto;
        $unicas[$foto['src']]['cats'][$cat] = $cat;
    }
}
?>
<section class="gallery" id="galeria" data-mood="dust">
  <header class="section-head"><h2 data-split><?= V::e($c['titulos']['galeria']) ?></h2><?php V::part('flourish') ?></header>
  <div class="filters"><button class="btn" data-filter="" aria-pressed="true">Todas</button>
  <?php foreach (array_keys($c['galeria']) as $cat): ?><button class="btn" data-filter="<?= V::e($cat) ?>" aria-pressed="false"><?= V::e($cat) ?></button><?php endforeach ?></div>
  <div class="grid">
  <?php foreach ($unicas as $item): ?>
    <button data-sfx="none" data-cat="<?= V::e(implode('|', $item['cats'])) ?>" data-full="<?= V::asset(V::variant($item['foto'], '1080')) ?>" data-blur="<?= V::asset(V::variant($item['foto'], 'blur')) ?>"><?= V::foto($item['foto'], 'framed taped', true, '(max-width: 799px) 45vw, 260px') ?></button>
  <?php endforeach ?>
  </div>
  <dialog class="lightbox" data-lightbox>
    <i class="lightbox-bg" aria-hidden="true"></i>
    <div class="lightbox-stage"><img alt="" draggable="false"></div>
    <p aria-live="polite"></p>
    <nav>
      <button class="round" data-step="-1" data-sfx="none" aria-label="Anterior"><?= V::icon('left') ?></button>
      <output></output>
      <button class="round" data-step="1" data-sfx="none" aria-label="Próxima"><?= V::icon('right') ?></button>
    </nav>
    <button class="round lightbox-close" data-close data-sfx="none" aria-label="Fechar"><?= V::icon('close') ?></button>
  </dialog>
</section>
