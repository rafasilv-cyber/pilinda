<?php

declare(strict_types=1);

namespace App\Core;

final class View
{
    public static string $base = '';

    public static function e(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
    }

    public static function asset(string $path): string
    {
        return self::e(self::$base . '/assets/' . $path);
    }

    public static function foto(array $foto, string $class = '', bool $lazy = true): string
    {
        // Se existir "nome-480.ext" ao lado da foto, o celular baixa a versão leve.
        $small = preg_replace('/(\.\w+)$/', '-480$1', $foto['src']);
        $srcset = is_file(dirname(__DIR__, 2) . "/public/assets/$small")
            ? sprintf(' srcset="%s 480w, %s 1200w" sizes="(max-width: 600px) 80vw, 400px"', self::asset($small), self::asset($foto['src']))
            : '';
        return sprintf(
            '<figure class="foto %s"><img src="%s"%s alt="%s" width="800" height="1000" decoding="async" style="object-position:%s"%s><figcaption>%s</figcaption></figure>',
            $class,
            self::asset($foto['src']),
            $srcset,
            self::e($foto['legenda']),
            self::e($foto['foco'] ?? '50% 50%'),
            $lazy ? ' loading="lazy"' : '',
            self::e($foto['legenda'])
        );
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
