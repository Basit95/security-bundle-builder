<?php

declare(strict_types=1);

namespace Tests\Feature;

use Tests\TestCase;

final class BundleCatalogTest extends TestCase
{
    public function test_catalog_endpoint_returns_successful_response(): void
    {
        $this->getJson('/api/bundle/catalog')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.currency', 'USD')
            ->assertJsonStructure([
                'success',
                'data' => [
                    'currency',
                    'steps',
                    'products',
                    'initialSelection',
                    'shipping',
                    'guarantee',
                ],
            ]);
    }

    public function test_catalog_contains_four_builder_steps(): void
    {
        $this->getJson('/api/bundle/catalog')
            ->assertOk()
            ->assertJsonCount(4, 'data.steps');
    }

    public function test_catalog_contains_all_nine_products(): void
    {
        $this->getJson('/api/bundle/catalog')
            ->assertOk()
            ->assertJsonCount(9, 'data.products');
    }

    public function test_catalog_contains_five_camera_products(): void
    {
        $products = collect(
            $this->getJson('/api/bundle/catalog')
                ->assertOk()
                ->json('data.products')
        );

        $this->assertCount(
            5,
            $products->where('category', 'cameras')
        );
    }

    public function test_camera_variants_are_available(): void
    {
        $products = collect(
            $this->getJson('/api/bundle/catalog')
                ->assertOk()
                ->json('data.products')
        );

        $camera = $products->firstWhere('id', 'wyze-cam-v4');

        $this->assertNotNull($camera);
        $this->assertCount(3, $camera['variants']);
        $this->assertSame(
            ['white', 'grey', 'black'],
            array_column($camera['variants'], 'id')
        );
    }

    public function test_required_hub_has_fixed_quantity(): void
    {
        $products = collect(
            $this->getJson('/api/bundle/catalog')
                ->assertOk()
                ->json('data.products')
        );

        $hub = $products->firstWhere('id', 'wyze-sense-hub');

        $this->assertNotNull($hub);
        $this->assertSame(1, $hub['minQuantity']);
        $this->assertSame(1, $hub['maxQuantity']);
        $this->assertSame(0, $hub['price']);
    }

    public function test_initial_bundle_pricing_matches_reference(): void
    {
        $catalog = $this->getJson('/api/bundle/catalog')
            ->assertOk()
            ->json('data');

        $products = collect($catalog['products'])->keyBy('id');

        $total = 0;
        $originalTotal = 0;

        foreach ($catalog['initialSelection'] as $selection) {
            $product = $products->get($selection['productId']);

            $this->assertNotNull($product);

            $quantity = $selection['quantity'];

            $total += $product['price'] * $quantity;

            $originalTotal += (
                $product['originalPrice'] ?? $product['price']
            ) * $quantity;
        }

        $this->assertSame(18789, $total);
        $this->assertSame(23881, $originalTotal);
        $this->assertSame(5092, $originalTotal - $total);
    }

    public function test_initial_selection_contains_valid_variants(): void
    {
        $catalog = $this->getJson('/api/bundle/catalog')
            ->assertOk()
            ->json('data');

        $products = collect($catalog['products'])->keyBy('id');

        foreach ($catalog['initialSelection'] as $selection) {
            $product = $products->get($selection['productId']);

            $this->assertNotNull($product);

            $this->assertGreaterThanOrEqual(
                $product['minQuantity'],
                $selection['quantity']
            );

            $this->assertLessThanOrEqual(
                $product['maxQuantity'],
                $selection['quantity']
            );

            if ($product['variants'] === []) {
                $this->assertNull($selection['variantId']);
                continue;
            }

            $this->assertContains(
                $selection['variantId'],
                array_column($product['variants'], 'id')
            );
        }
    }
}