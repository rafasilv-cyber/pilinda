<?php use App\Core\View as V; ?>
<div class="opening" data-opening>
  <h1><?= V::e($c['abertura']['frase']) ?></h1>
  <div class="envelope" aria-hidden="true"><i class="env-back"></i><i class="env-letter"><?= V::e($c['nome']) ?></i><i class="env-front"></i><i class="env-flap"></i><i class="seal">♥</i></div>
  <button class="btn gold" data-open><?= V::e($c['abertura']['botao']) ?></button>
  <small>Aumente o som: a música começa ao abrir.</small>
</div>
<div class="snow" aria-hidden="true"></div>
<main inert>
<?php
$n = $c['natal'];
$i = 0;
$faixa = static function (string $class, string $titulo, string $subtitulo, string $simbolo): void { ?>
<div class="christmas-divider divider-<?= V::e($class) ?>">
  <span class="divider-symbol" aria-hidden="true"><?= V::e($simbolo) ?></span>
  <span class="divider-line" aria-hidden="true"></span>
  <div class="divider-copy"><strong><?= V::e($titulo) ?></strong><small><?= V::e($subtitulo) ?></small></div>
  <span class="divider-line" aria-hidden="true"></span>
  <span class="divider-symbol" aria-hidden="true"><?= V::e($simbolo) ?></span>
</div>
<?php };
?>
<section class="tree-section" data-tree-section>
  <div class="tree-sky" aria-hidden="true"></div>
  <p class="tree-kicker">Uma lembrança em cada luz</p>
  <h2><?= V::e($n['titulo']) ?></h2>
  <p class="tree-intro"><?= V::e($n['frase']) ?></p>
  <div class="tree">
    <div class="tree-halo" aria-hidden="true"></div>
    <span class="star-glow" aria-hidden="true"></span>
    <button class="star" aria-label="Abrir a carta da estrela" data-title="<?= V::e($n['carta'][0]) ?>" data-msg="<?= V::e($n['carta'][1]) ?>"></button>
    <div class="crown">
    <?php foreach ([1, 2, 3, 4] as $qtd): ?><div class="tier">
      <?php foreach (array_slice($n['bolas'], $i, $qtd) as [$f, $msg]): ?>
      <button class="ball" style="--i:<?= $i++ ?>" aria-label="<?= V::e($f['legenda']) ?>" data-title="<?= V::e($f['legenda']) ?>" data-msg="<?= V::e($msg) ?>" data-src="<?= V::asset($f['src']) ?>"><img src="<?= V::asset($f['src']) ?>" alt="" style="object-position:<?= V::e($f['foco']) ?>"></button>
      <?php endforeach ?>
    </div><?php endforeach ?>
    </div>
    <div class="trunk"></div>
    <div class="presents"><?php foreach ($n['presentes'] as [$t, $msg]): ?><button class="present" aria-label="<?= V::e($t) ?>" data-title="<?= V::e($t) ?>" data-msg="<?= V::e($msg) ?>"></button><?php endforeach ?></div>
  </div>
  <output aria-live="polite"></output>
  <dialog><img alt=""><h3></h3><p></p><button class="btn">Fechar</button></dialog>
</section>
<?php $faixa('forest', 'Luzes que guardam histórias', 'Cada brilho leva um pedacinho de nós.', '✦'); ?>
<section class="cover">
  <div class="book-cover">
    <h2><?= V::e($c['capa']['titulo']) ?></h2>
    <p class="script"><?= V::e($c['nome']) ?></p>
    <?= V::foto($c['capa']['foto'], 'framed', false) ?>
    <p><?= V::e($c['capa']['frase']) ?></p>
    <p class="since">Desde <?= (new DateTimeImmutable($c['inicio']))->format('d/m/Y') ?></p>
    <a class="btn gold" href="#album"><?= V::e($c['capa']['botao']) ?></a>
  </div>
</section>
<?php $faixa('wine', 'Um capítulo de cada vez', 'Vire as páginas com carinho.', '❄'); ?>
<section id="album" class="album">
  <h2><?= V::e($c['titulos']['album']) ?></h2>
  <div class="book" data-book>
  <?php foreach ($c['album'] as $p): ?>
    <article class="page <?= V::e($p['layout']) ?>"><div>
      <h3><?= V::e($p['titulo']) ?></h3>
      <?php if (!empty($p['fotos'])): ?><div class="photos"><?php foreach ($p['fotos'] as $f) echo V::foto($f, 'framed'); ?></div><?php endif ?>
      <?php if (!empty($p['texto'])): ?><p><?= V::e($p['texto']) ?></p><?php endif ?>
      <?php if (!empty($p['itens'])): ?><ul><?php foreach ($p['itens'] as $i): ?><li><?= V::e($i) ?></li><?php endforeach ?></ul><?php endif ?>
      <?php if ($p['layout'] === 'carta'): ?><p class="script"><?= V::e($c['de']) ?></p><?php endif ?>
    </div></article>
  <?php endforeach ?>
  </div>
  <nav class="book-nav"><button class="btn" data-prev>Voltar</button><output data-page></output><button class="btn" data-next>Avançar</button></nav>
</section>
<?php $faixa('midnight', 'Memórias que brilham', 'O nosso filme passa em cada lembrança.', '✧'); ?>
<section class="retro">
  <h2><?= V::e($c['titulos']['retro']) ?></h2>
  <?php foreach ($c['retro'] as [$titulo, $texto, $foto]): ?>
  <article class="scene"><?= V::foto($foto) ?><div><h3><?= V::e($titulo) ?></h3><p><?= V::e($texto) ?></p></div></article>
  <?php endforeach ?>
</section>
<?php $faixa('evergreen', 'O melhor presente é ter você', 'O tempo fica mais bonito ao seu lado.', '★'); ?>
<section class="counter">
  <h2><?= V::e($c['titulos']['contador']) ?></h2>
  <div data-counter="<?= V::e($c['inicio']) ?>"></div>
</section>
<?php $faixa('snowy', 'Uma constelação de momentos', 'Cada foto acende uma nova luz.', '❅'); ?>
<section class="gallery">
  <h2><?= V::e($c['titulos']['galeria']) ?></h2>
  <div class="filters"><button class="btn" data-filter="" aria-pressed="true">Todas</button>
  <?php foreach (array_keys($c['galeria']) as $cat): ?><button class="btn" data-filter="<?= V::e($cat) ?>" aria-pressed="false"><?= V::e($cat) ?></button><?php endforeach ?></div>
  <div class="grid">
  <?php
  $galeriaUnica = [];
  foreach ($c['galeria'] as $cat => $fotos) {
      foreach ($fotos as $foto) {
          $src = $foto['src'];
          if (!isset($galeriaUnica[$src])) {
              $galeriaUnica[$src] = ['foto' => $foto, 'categorias' => []];
          }
          if (!in_array($cat, $galeriaUnica[$src]['categorias'], true)) {
              $galeriaUnica[$src]['categorias'][] = $cat;
          }
      }
  }
  foreach ($galeriaUnica as $item): ?>
    <button data-cat="<?= V::e(implode('|', $item['categorias'])) ?>"><?= V::foto($item['foto'], 'framed') ?></button>
  <?php endforeach ?>
  </div>
  <dialog data-lightbox><img alt=""><p></p><button class="btn" data-step="-1">Anterior</button><button class="btn" data-close>Fechar</button><button class="btn" data-step="1">Próxima</button></dialog>
</section>
<?php $faixa('red', 'Feito com amor', 'Que este Natal fique para sempre.', '♥'); ?>
<section class="surprise">
  <h2><?= V::e($c['titulos']['surpresa']) ?></h2>
  <button class="gift" data-gift><span></span><?= V::e($c['final']['botao']) ?></button>
  <article class="letter" data-letter hidden tabindex="-1">
    <h3 class="script"><?= V::e($c['final']['titulo']) ?></h3>
    <?php foreach ($c['final']['paragrafos'] as $t): ?><p><?= V::e($t) ?></p><?php endforeach ?>
    <?= V::foto($c['final']['foto'], 'framed') ?>
    <p class="script"><?= V::e($c['final']['assinatura']) ?>,<br><?= V::e($c['de']) ?></p>
    <p class="closing"><?= V::e($c['final']['encerramento']) ?></p>
  </article>
</section>
</main>
<aside class="player" data-player hidden>
  <audio src="<?= V::asset($c['musica']['arquivo']) ?>" loop preload="none"></audio>
  <button data-toggle aria-label="Reproduzir ou pausar"><i data-lucide="play" class="on-pause"></i><i data-lucide="pause" class="on-play"></i></button>
  <span class="eq" aria-hidden="true"><b></b><b></b><b></b></span>
  <div class="player-body"><span><?= V::e($c['musica']['nome']) ?></span><input type="range" min="0" max="1" step="0.05" value="0.5" aria-label="Volume"></div>
  <button data-min aria-label="Minimizar ou expandir" aria-expanded="true"><i data-lucide="chevrons-left-right"></i></button>
</aside>
