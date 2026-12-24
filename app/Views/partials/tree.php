<?php use App\Core\View as V; ?>
<?php
// Curvas do cordão de luzes sobre a árvore: [altura, meia largura, lâmpadas]
$voltas = [[92, 34, 3], [168, 66, 5], [262, 98, 6], [352, 134, 8], [440, 166, 9]];
$fio = '';
$luzes = ['', '', ''];
$k = 0;
foreach ($voltas as $v => [$y, $w, $qtd]) {
    $queda = 16 + $v * 5;
    $incl = $v % 2 ? 9 : -9;
    $fio .= sprintf('M%d %dQ200 %d %d %d', 200 - $w, $y - $incl, $y + $queda * 2, 200 + $w, $y + $incl);
    for ($j = 0; $j < $qtd; $j++) {
        $t = ($j + 0.5) / $qtd;
        $x = 200 - $w + 2 * $w * $t;
        $py = (1 - $t) ** 2 * ($y - $incl) + 2 * $t * (1 - $t) * ($y + $queda * 2) + $t ** 2 * ($y + $incl);
        $cor = ['#ffe09a', '#ffd06b', '#ffb3a6', '#dff7ea'][$k % 4];
        $luzes[$k++ % 3] .= sprintf('<circle cx="%.1f" cy="%.1f" r="9" fill="%s" opacity=".2"/><circle cx="%.1f" cy="%.1f" r="5" fill="%s" opacity=".35"/><circle cx="%.1f" cy="%.1f" r="2.500" fill="#fffdf2"/>', $x, $py, $cor, $x, $py, $cor, $x, $py);
    }
}
$i = 0;
?>
<section class="tree-section" id="arvore" data-tree-section data-mood="snow">
  <div class="sky" aria-hidden="true"><i class="stars"></i><i class="stars far"></i><i class="moon"></i></div>
  <svg class="hills" viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path data-depth="40" fill="#16384a" d="M0 170c120-60 260-90 420-50s250 60 420 10 330-90 600 0v190H0z"/>
    <path data-depth="22" fill="#0f2b39" d="M0 230l22-46 20 40 26-62 28 60 22-40 24 44 30-70 32 72 26-44 24 38c80-10 180-30 300-14s240 30 380 8l24-46 26 42 30-74 32 72 24-42 22 40 28-64 30 66 26-38 24 40 30-58 28 60 32-44 34 50v170H0z"/>
    <path data-depth="0" fill="#d5e6ea" fill-opacity=".9" d="M0 288c220-46 460-54 720-34s480 18 720-14v80H0z"/>
    <path data-depth="0" fill="#a9c6cf" fill-opacity=".55" d="M0 306c260-26 480-28 760-12s460 8 680-10v36H0z"/>
  </svg>
  <div class="tree-copy">
    <p class="tree-kicker">Uma lembrança em cada luz</p>
    <h2 data-split><?= V::e($n['titulo']) ?></h2>
    <p class="tree-intro"><?= V::e($n['frase']) ?></p>
    <div class="tree-progress"><i aria-hidden="true"></i><output aria-live="polite"></output></div>
  </div>
  <div class="tree" data-tree>
    <div class="tree-halo" aria-hidden="true"></div>
    <div class="star-wrap"><span class="star-glow" aria-hidden="true"></span>
      <button class="star" data-sfx="none" data-kind="carta" aria-label="Abrir a carta da estrela" data-title="<?= V::e($n['carta'][0]) ?>" data-msg="<?= V::e($n['carta'][1]) ?>"><svg viewBox="0 0 100 100" aria-hidden="true"><?php
        // Estrela lapidada: dez facetas alternando luz e sombra
        for ($p = 0; $p < 10; $p++) {
            $pt = static fn (int $q): string => sprintf('%.1f,%.1f', 50 + ($q % 2 ? 20 : 48) * sin($q * M_PI / 5), 52 - ($q % 2 ? 20 : 48) * cos($q * M_PI / 5));
            printf('<polygon points="50,52 %s %s" fill="%s"/>', $pt($p), $pt($p + 1), ['#fff3c4', '#e0b850', '#f9df95', '#b98a2c', '#eac768', '#a97b22', '#e6c161', '#c4963a', '#fbe6a6', '#dfb74f'][$p]);
        }
      ?></svg></button></div>
    <div class="crown">
      <img class="crown-art" src="<?= V::asset('images/arte/arvore.webp') ?>" alt="" width="900" height="1125">
      <svg class="lights wire" viewBox="0 0 400 500" aria-hidden="true"><path d="<?= $fio ?>"/></svg>
      <?php foreach ($luzes as $l): ?><svg class="lights" viewBox="0 0 400 500" aria-hidden="true"><?= $l ?></svg><?php endforeach ?>
      <?php foreach ([1, 2, 3, 4] as $qtd): ?><div class="tier">
        <?php foreach (array_slice($n['bolas'], $i, $qtd) as [$f, $msg]): ?>
        <button class="ball" data-sfx="none" data-kind="foto" style="--i:<?= $i++ ?>" aria-label="<?= V::e($f['legenda']) ?>" data-title="<?= V::e($f['legenda']) ?>" data-msg="<?= V::e($msg) ?>" data-src="<?= V::asset(V::variant($f, '1080')) ?>"><span class="glass"><?= V::img($f, false, '100px', '') ?></span></button>
        <?php endforeach ?>
      </div><?php endforeach ?>
    </div>
    <div class="trunk" aria-hidden="true"></div>
    <div class="presents"><?php foreach ($n['presentes'] as [$t, $msg]): ?><button class="present" data-sfx="none" data-kind="presente" aria-label="<?= V::e($t) ?>" data-title="<?= V::e($t) ?>" data-msg="<?= V::e($msg) ?>"><span class="present-lid"><?php V::part('bow') ?></span><span class="present-box"></span></button><?php endforeach ?></div>
  </div>
  <dialog class="memory" data-memory><div class="memory-card"><div class="memory-photo"><img alt=""></div><h3></h3><p></p><button class="btn" data-close data-sfx="none">Fechar</button></div></dialog>
</section>
