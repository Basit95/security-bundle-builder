<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\File;

final class BundleCatalogService
{
    public function getCatalog(): array
    {
        return json_decode(
            File::get(resource_path('data/bundle-catalog.json')),
            true,
            512,
            JSON_THROW_ON_ERROR
        );
    }
}