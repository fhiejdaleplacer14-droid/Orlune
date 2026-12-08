<?php

namespace Tests\Feature\Public;

use App\Models\Article;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** The sitemap lists every public page and nothing else. */
class SitemapTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_only_public_content_with_last_change_times(): void
    {
        $brand = Brand::factory()->create();
        $emptyBrand = Brand::factory()->create();
        $category = Category::factory()->create();
        $hiddenCategory = Category::factory()->hidden()->create();
        $product = Product::factory()->published()->create(['brand_id' => $brand->id, 'category_id' => $category->id]);
        $draftProduct = Product::factory()->create(['brand_id' => $emptyBrand->id]);
        $article = Article::factory()->published()->create();
        $dueArticle = Article::factory()->scheduled(now()->subHour())->create();
        Article::factory()->scheduled()->create();
        Article::factory()->archived()->create();
        $collection = Collection::factory()->published()->create();
        Collection::factory()->create();

        $response = $this->getJson('/api/v1/sitemap')->assertOk();

        $slugs = fn (string $key) => collect($response->json("data.$key"))->pluck('slug')->all();

        $this->assertSame([$product->slug], $slugs('products'));
        $this->assertNotContains($draftProduct->slug, $slugs('products'));
        $this->assertEqualsCanonicalizing([$article->slug, $dueArticle->slug], $slugs('articles'));
        $this->assertSame([$collection->slug], $slugs('collections'));
        $this->assertContains($category->slug, $slugs('categories'));
        $this->assertNotContains($hiddenCategory->slug, $slugs('categories'));
        $this->assertSame([$brand->slug], $slugs('brands'));

        $response->assertJsonPath('data.products.0.updated_at', $product->fresh()->updated_at->toIso8601String());
    }

    public function test_entries_carry_only_slug_and_updated_at(): void
    {
        Product::factory()->published()->create();

        $this->getJson('/api/v1/sitemap')
            ->assertOk()
            ->assertExactJsonStructure(['data' => [
                'products' => [['slug', 'updated_at']],
                'articles',
                'collections',
                'categories',
                'brands',
            ]]);
    }
}
