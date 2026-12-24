<?php use App\Core\View as V; ?>
<!doctype html>
<html lang="pt-BR" class="site-locked">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0f2a1e">
<title><?= V::e($c['capa']['titulo'] . ' | ' . $c['nome']) ?></title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%238e1f2f'/%3E%3Cpath d='M16 5l3 8 8 3-8 3-3 8-3-8-8-3 8-3z' fill='%23d8b45a'/%3E%3C/svg%3E">
<link rel="preload" href="<?= V::e(V::$base) ?>/assets/fonts/cormorant-garamond.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<?php foreach (['base', 'components', 'opening', 'tree', 'cover', 'album', 'film', 'counter', 'gallery', 'surprise', 'dock'] as $css): ?>
<link rel="stylesheet" href="<?= V::asset("css/$css.css") ?>">
<?php endforeach ?>
<?php foreach (['gsap.min', 'ScrollTrigger.min', 'page-flip.browser'] as $lib): ?>
<script defer src="<?= V::asset("vendor/$lib.js") ?>"></script>
<?php endforeach ?>
<script type="importmap"><?= V::importMap() ?></script>
<script type="module" src="<?= V::asset('js/main.js') ?>"></script>
</head>
<body class="locked"><?= $slot ?></body>
</html>
