<?php

declare(strict_types=1);

namespace App\Core;

final class View
{
    public static string $base = '';

    // Traços dos ícones (Lucide, licença ISC), embutidos para não carregar a biblioteca inteira.
    private const ICONS = [
        'play' => '<path d="M7 4.5v15l12-7.500z" fill="currentColor"/>',
        'pause' => '<path d="M8.500 5v14M15.500 5v14" stroke-width="3"/>',
        'bell' => '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.410 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/><path class="slash" d="M3 3l18 18"/>',
        'sliders' => '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',
        'chapters' => '<path class="l1" d="M4 7h16"/><path class="l2" d="M4 12h11"/><path class="l3" d="M4 17h16"/>',
        'expand' => '<path d="m9 7-5 5 5 5M15 7l5 5-5 5"/>',
        'left' => '<path d="m15 5-7 7 7 7"/>',
        'right' => '<path d="m9 5 7 7-7 7"/>',
        'close' => '<path d="M6 6l12 12M18 6 6 18"/>',
    ];

    public static function e(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
    }

    private static function file(string $path): string
    {
        return dirname(__DIR__, 2) . '/public/assets/' . $path;
    }

    /** URL pública com a data do arquivo, para o navegador nunca usar uma versão antiga. */
    public static function asset(string $path): string
    {
        $url = self::$base . '/assets/' . implode('/', array_map('rawurlencode', explode('/', $path)));
        $file = self::file($path);
        return self::e(is_file($file) ? $url . '?v=' . filemtime($file) : $url);
    }

    public static function icon(string $name): string
    {
        return '<svg class="icon icon-' . $name . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
            . self::ICONS[$name] . '</svg>';
    }

    /** Inclui um trecho de app/Views/partials. */
    public static function part(string $name, array $data = []): void
    {
        extract($data, EXTR_SKIP);
        require __DIR__ . "/../Views/partials/$name.php";
    }

    /** Versões leves da foto (tools/arte.mjs). Sem elas, a original é usada. */
    public static function variant(array $foto, string $suffix): string
    {
        $path = preg_replace('/\.\w+$/', "-$suffix.webp", $foto['src']);
        return is_file(self::file($path)) ? $path : $foto['src'];
    }

    public static function img(array $foto, bool $lazy = true, string $sizes = '(max-width: 600px) 80vw, 400px', ?string $alt = null): string
    {
        $large = self::variant($foto, '1080');
        $srcset = [];
        $legacy = preg_replace('/(\.\w+)$/', '-480$1', $foto['src']);
        foreach (array_unique([self::variant($foto, '480'), $legacy, $large]) as $path) {
            $size = is_file(self::file($path)) ? getimagesize(self::file($path)) : false;
            if ($size) {
                $srcset[$size[0]] = self::asset($path) . " {$size[0]}w";
            }
        }
        [$w, $h] = is_file(self::file($large)) ? getimagesize(self::file($large)) : [800, 1000];
        return sprintf(
            '<img src="%s"%s alt="%s" width="%d" height="%d" decoding="async"%s style="object-position:%s;--ar:%s">',
            self::asset($large),
            count($srcset) > 1 ? ' srcset="' . implode(', ', $srcset) . '" sizes="' . self::e($sizes) . '"' : '',
            self::e($alt ?? $foto['legenda']),
            $w,
            $h,
            $lazy ? ' loading="lazy"' : '',
            self::e($foto['foco'] ?? '50% 50%'),
            number_format($w / $h, 4, '.', '')
        );
    }

    public static function foto(array $foto, string $class = '', bool $lazy = true, string $sizes = '(max-width: 600px) 80vw, 400px'): string
    {
        return sprintf(
            '<figure class="foto %s"><span class="foto-img">%s</span><figcaption>%s</figcaption></figure>',
            $class,
            self::img($foto, $lazy, $sizes),
            self::e($foto['legenda'])
        );
    }

    /** Mapa de importação: dá a cada módulo JS a versão do próprio arquivo. */
    public static function importMap(): string
    {
        $dir = self::file('js');
        $map = [];
        foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($dir, \FilesystemIterator::SKIP_DOTS)) as $file) {
            if ($file->getExtension() === 'js') {
                $path = 'js/' . str_replace('\\', '/', substr($file->getPathname(), strlen($dir) + 1));
                $map[self::$base . "/assets/$path"] = html_entity_decode(self::asset($path), ENT_QUOTES);
            }
        }
        return json_encode(['imports' => $map], JSON_UNESCAPED_SLASHES | JSON_HEX_TAG);
    }

    public static function render(string $page, array $data): void
    {
        extract($data, EXTR_SKIP);
        ob_start();
        require __DIR__ . "/../Views/pages/$page.php";
        $slot = ob_get_clean();
        require __DIR__ . '/../Views/layouts/main.php';
    }
}
