<?php

declare(strict_types=1);

namespace App\Models;

use DateTimeImmutable;
use RuntimeException;

final class Gift
{
    public function __construct(private string $file)
    {
    }

    public function content(): array
    {
        $data = is_file($this->file) ? require $this->file : null;
        if (!is_array($data)) {
            throw new RuntimeException('Conteúdo não encontrado.');
        }
        new DateTimeImmutable($data['inicio']); // falha cedo se a data for inválida
        return $data;
    }
}
