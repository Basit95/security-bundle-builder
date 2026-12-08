<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\BundleCatalogService;
use Illuminate\Http\JsonResponse;

final class BundleController extends Controller
{
    public function __construct(
        private readonly BundleCatalogService $catalogService
    ) {}

    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $this->catalogService->getCatalog(),
        ]);
    }
}