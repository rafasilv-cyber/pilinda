<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\View;
use App\Models\Gift;

final class HomeController
{
    public function index(): void
    {
        $gift = new Gift(dirname(__DIR__, 2) . '/config/content.php');
        View::render('home', ['c' => $gift->content()]);
    }
}
