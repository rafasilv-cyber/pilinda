<?php use App\Core\View as V; ?>
<?php
$capitulos = [
    'arvore' => $c['natal']['titulo'], 'capa' => $c['capa']['titulo'], 'album' => $c['titulos']['album'], 'filme' => $c['titulos']['retro'],
    'contador' => $c['titulos']['contador'], 'galeria' => $c['titulos']['galeria'], 'surpresa' => $c['titulos']['surpresa'],
];
?>
<aside class="player" data-player hidden aria-label="Música e som">
  <audio src="<?= V::asset($c['musica']['arquivo']) ?>" loop preload="none"></audio>
  <button class="disc" data-toggle data-sfx="none" aria-label="Reproduzir ou pausar" aria-pressed="false"><i class="vinyl" aria-hidden="true"></i><?= V::icon('play') ?><?= V::icon('pause') ?></button>
  <div class="player-body"><span><?= V::e($c['musica']['nome']) ?></span><span class="eq" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></span></div>
  <button class="tool extra" data-effects data-sfx="none" aria-label="Efeitos sonoros" aria-pressed="true"><?= V::icon('bell') ?></button>
  <button class="tool extra" data-mixer data-sfx="none" aria-label="Volumes" aria-expanded="false" aria-controls="mixer"><?= V::icon('sliders') ?></button>
  <button class="tool" data-menu data-sfx="none" aria-label="Capítulos" aria-haspopup="dialog"><?= V::icon('chapters') ?></button>
  <button class="tool" data-min aria-label="Minimizar ou expandir" aria-expanded="true"><?= V::icon('expand') ?></button>
  <div class="mixer" id="mixer" data-mixer-panel hidden>
    <?php foreach (['master' => 'Volume geral', 'music' => 'Música', 'sfx' => 'Efeitos'] as $canal => $nome): ?>
    <label><span><?= $nome ?></span><input type="range" min="0" max="1" step="0.05" data-volume="<?= $canal ?>"></label>
    <?php endforeach ?>
  </div>
</aside>
<dialog class="chapters" data-chapters aria-label="Capítulos">
  <nav><?php foreach ($capitulos as $id => $nome): ?><a href="#<?= $id ?>" data-sfx="none"><i aria-hidden="true">✦</i><?= V::e($nome) ?></a><?php endforeach ?></nav>
  <button class="round" data-close data-sfx="none" aria-label="Fechar"><?= V::icon('close') ?></button>
</dialog>
