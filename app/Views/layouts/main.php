<?php use App\Core\View as V; ?>
<!doctype html>
<html lang="pt-BR" class="site-locked">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title><?= V::e($c['capa']['titulo'] . ' | ' . $c['nome']) ?></title>
<link href="https://fonts.googleapis.com/css2?family=Allura&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<?php foreach (['base', 'components', 'pages', 'responsive', 'natal'] as $css):
  $cssFile = dirname(__DIR__, 3) . "/public/assets/css/$css.css";
  $cssVersion = is_file($cssFile) ? filemtime($cssFile) : time();
?><link rel="stylesheet" href="<?= V::asset("css/$css.css") ?>?v=<?= $cssVersion ?>"><?php endforeach ?>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/lucide@0.469.0/dist/umd/lucide.min.js"></script>
<?php $mainJs = dirname(__DIR__, 3) . '/public/assets/js/main.js'; ?>
<script type="module" src="<?= V::asset('js/main.js') ?>?v=<?= is_file($mainJs) ? filemtime($mainJs) : time() ?>"></script>
</head>
<body class="locked"><?= $slot ?></body>
</html>
