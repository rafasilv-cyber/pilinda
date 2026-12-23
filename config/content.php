<?php
// EDITE AQUI todo o conteúdo do presente. Fotos: public/assets/images/
$f = static fn (string $src, string $legenda, string $foco = '100%'): array => ['src' => "images/$src", 'legenda' => $legenda, 'foco' => $foco];
$m1 = $f('momentos/pi2.png', 'Como é todo vestido ficar perfeito em você?', '50% 12%');
$m2 = $f('momentos/pívermei.jpeg', 'A dona dos meus melhores sentimentos.', '50% 50%');
$s1 = $f('sorrisos/picomeco.jpeg', 'O começo da nossa história mais bonita.');
$s2 = $f('sorrisos/eueela.jpeg', 'Nós sorrindo pra foto');
$v1 = $f('viagens/pitirando.jpeg', 'Pi tirando foto com meu celular');
$v2 = $f('viagens/pieirma.png', 'Minha menina preciosa.');
$d1 = $f('datas/pi1.jpg', 'No topo de nossa árvore');
$d2 = $f('datas/piolimpia.png', '3 Dias antes dessa foto a gente se viu em olímpia');
$l1 = $f('lembrancas/pienchendo.jpeg', 'Pi enchendo meu saco');
$l2 = $f('lembrancas/pifamily.png', 'Aqui de onde vem tanta beleza.');

return [
    'nome' => 'Nath',
    'de' => 'Rafa',
    'inicio' => '2026-05-15T19:18:00-03:00',
    'abertura' => ['frase' => 'Seu presente de Natal, Nath.', 'botao' => 'Abrir o presente'],
    // Árvore: exatamente 10 bolas [foto, mensagem]
    'natal' => [
        'titulo' => 'Feliz Natal, meu amorzinho',
        'frase' => 'Toque nas bolas, nos presentes e na estrela.',
        'bolas' => [
            [$d1, 'A aniversariante que faz meus dias melhores.'], [$m1, 'Minha princesa linda.'],
            [$s1, 'Que sorte a minha ter você.'], [$l1, 'Mal sabia eu que seria você.'],
            [$v1, 'Minha eterna paixão.'], [$s2, 'Obrigado por cada risada boba.'],
            [$d2, 'Desde o começo, meu encanto.'], [$l2, 'Sua felicidade também é minha.'],
            [$v2, 'Seus olhos estavam lindos.'], [$m2, 'Feliz aniversário, minha anjinha.'],
        ],
        'presentes' => [
            ['Vale um jantar', 'Uma noite pra comemorar na minha conta.'],
            ['Uma promessa', 'Vou cuidar de você nos dias fáceis e nos difíceis.'],
            ['Um desejo', 'Que no próximo Natal a gente faça algo especial juntos.'],
        ],
        'carta' => ['Nathália,', 'Neste Natal eu não queria dar só um objeto. Queria dar um lugar onde a nossa história fica acesa. Você é o meu melhor presente. Eu te amo.'],
    ],
    'capa' => ['titulo' => 'Nossa História', 'frase' => 'De todos os lugares do mundo, o meu preferido é ao seu lado.', 'foto' => $m1, 'botao' => 'Começar a experiência'],
    'titulos' => ['album' => 'Nosso álbum', 'retro' => 'O nosso filme', 'contador' => 'Estamos juntos há', 'galeria' => 'Nossas fotografias', 'surpresa' => 'Ainda falta uma coisa'],
    // layouts: dedicatoria, foto, lista, polaroids, linha, momentos, sonhos, carta, fim
    'album' => [
        ['layout' => 'dedicatoria', 'titulo' => 'Para você', 'texto' => 'Nathália, cada página aqui é um pedaço do que sinto. Vire devagar.'],
        ['layout' => 'foto', 'titulo' => 'Feliz Natal Pi!', 'texto' => 'Façilmente passaria esse natal com você.', 'fotos' => [$d1]],
        ['layout' => 'foto', 'titulo' => 'Nossos primeiros momentos', 'texto' => 'Era tanto nervosismo falando com você, que pelo amor de Deus.', 'fotos' => [$l1]],
        ['layout' => 'lista', 'titulo' => 'O que eu amo em você', 'itens' => ['Seu sorriso que ilumina meus dias.', 'O brilho dos seus olhos.', 'Seu jeitinho único de ser.', 'A paz que encontro no seu abraço.']],
        ['layout' => 'polaroids', 'titulo' => 'Lembranças e meu amor', 'fotos' => [$s1, $l2]],
        ['layout' => 'linha', 'titulo' => 'Nossa linha do tempo', 'itens' => ['15 de Maio 2026: o começo', '28 De Maio 2026: Nossa primeira viagem juntos', '11 De dezembro 2026: A nossa última vigem juntos', '15 de dezembro de 2026: 7 meses de nós!']],
        ['layout' => 'momentos', 'titulo' => 'Momentos favoritos', 'itens' => ['No clube juntos passando frio', 'Deitadinho com você nas viagens', 'Aquela primeira vez que conversamos no clube'], 'fotos' => [$v1]],
        ['layout' => 'sonhos', 'titulo' => 'O que ainda quero viver', 'itens' => ['Viajar só eu e você', 'Ter o nosso cantinho', 'Passar o Natal com você']],
        ['layout' => 'carta', 'titulo' => 'Meu amor,', 'texto' => 'Se eu pudesse escolher de novo, em qualquer vida, escolheria você. Obrigado por fazer os dias comuns parecerem raros.'],
        ['layout' => 'fim', 'titulo' => 'Para sempre', 'texto' => 'E essa história está só começando.'],
    ],
    'retro' => [
        ['O começo de tudo', 'Antes de você, eu não sabia que estava esperando.', $d1],
        ['O primeiro encontro', 'O relógio correu. A gente nem viu.', $l1],
        ['As primeiras lembranças', 'Fotos tremidas, memórias nítidas.', $s2],
        ['O que marcou a história', 'Cada data virou um lugar para voltar.', $d2],
        ['As pequenas coisas', 'Um bom-dia, um casaco emprestado, um “chegou bem?”.', $l2],
        ['O que aprendemos juntos', 'A ouvir, a ceder e a recomeçar conversando.', $m2],
        ['O que queremos viver', 'Mais estradas, mais mapas, mais nós.', $v2],
        ['Minha declaração', 'Eu amo você, hoje e em todos os amanhãs.', $m1],
    ],
    'galeria' => [
        'Nossos momentos' => [$m1, $m2], 'Sorrisos' => [$s1, $s2], 'Viagens' => [$v1, $v2],
        'Datas especiais' => [$d1, $d2], 'Lembranças favoritas' => [$l1, $l2],
    ],
    'musica' => ['nome' => 'Pétala', 'arquivo' => 'audio/petala.mp3'],
    'final' => [
        'botao' => 'Abrir a caixa', 'titulo' => 'Nathália,',
        'paragrafos' => [
            'Fiz este lugar porque algumas coisas não cabem numa mensagem. Você é a calma no meio da pressa e a alegria que eu não sabia pedir.',
            'Não prometo dias perfeitos. Prometo presença, cuidado e a vontade de escolher você em cada um deles.',
        ],
        'foto' => $m2, 'assinatura' => 'Com todo o meu amor', 'encerramento' => 'De todas as minhas histórias, você é a favorita.',
    ],
];
