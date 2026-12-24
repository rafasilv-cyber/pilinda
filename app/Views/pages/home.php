<?php
use App\Core\View as V;

// Faixas de luzes que ligam um capítulo ao outro: [classe, título, subtítulo, símbolo]
$faixa = static fn (string ...$f) => V::part('divider', ['faixa' => $f]);

V::part('opening', ['c' => $c]);
?>
<canvas class="atmosphere" data-atmosphere aria-hidden="true"></canvas>
<div class="veil" data-veil aria-hidden="true"><i></i></div>
<main inert>
<?php
V::part('tree', ['n' => $c['natal']]);
$faixa('forest', 'Luzes que guardam histórias', 'Cada brilho leva um pedacinho de nós.', '✦');
V::part('cover', ['c' => $c]);
$faixa('wine', 'Um capítulo de cada vez', 'Vire as páginas com carinho.', '❄');
V::part('album', ['c' => $c]);
$faixa('midnight', 'Memórias que brilham', 'O nosso filme passa em cada lembrança.', '✧');
V::part('film', ['c' => $c]);
$faixa('evergreen', 'O melhor presente é ter você', 'O tempo fica mais bonito ao seu lado.', '★');
V::part('counter', ['c' => $c]);
$faixa('snowy', 'Uma constelação de momentos', 'Cada foto acende uma nova luz.', '❅');
V::part('gallery', ['c' => $c]);
$faixa('red', 'Feito com amor', 'Que este Natal fique para sempre.', '♥');
V::part('surprise', ['c' => $c]);
?>
</main>
<?php V::part('dock', ['c' => $c]) ?>
