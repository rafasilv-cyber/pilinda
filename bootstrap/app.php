<?php

declare(strict_types=1);

spl_autoload_register(static function (string $class): void {
    if (str_starts_with($class, 'App\\')) {
        require dirname(__DIR__) . '/app/' . str_replace('\\', '/', substr($class, 4)) . '.php';
    }
});

try {
    $base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/index.php')), '/.');
    $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $prefix = str_starts_with($uri, $base) ? $base : preg_replace('#/public$#', '', $base);
    $path = '/' . trim(str_replace('index.php', '', substr($uri, strlen($prefix))), '/');
    App\Core\View::$base = $base;

    $routes = require dirname(__DIR__) . '/routes/web.php';
    if (!isset($routes[$path])) {
        http_response_code(404);
        exit('Página não encontrada.');
    }
    [$controller, $method] = $routes[$path];
    (new $controller())->$method();
} catch (Throwable $e) {
    error_log(date('c') . " $e\n", 3, dirname(__DIR__) . '/storage/logs/app.log');
    http_response_code(500);
    echo 'Algo deu errado. Veja storage/logs/app.log.';
}
