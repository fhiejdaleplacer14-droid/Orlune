<?php

namespace Tests\Feature\Database;

use App\Models\AffiliateClick;
use App\Models\AffiliateLink;
use App\Models\Article;
use App\Models\Category;
use App\Models\Media;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/** The database itself must reject invalid data, not just the application. */
class SchemaConstraintsTest extends TestCase
{
    use RefreshDatabase;

    public function test_product_slugs_are_unique(): void
    {
        Product::factory()->create(['slug' => 'linen-throw']);

        $this->expectException(QueryException::class);
        Product::factory()->create(['slug' => 'linen-throw']);
    }

    public function test_status_check_constraint_rejects_unknown_values(): void
    {
        $product = Product::factory()->create();

        $this->expectException(QueryException::class);
        DB::table('products')->where('id', $product->id)->update(['status' => 'live']);
    }

    public function test_rating_must_be_between_1_and_10(): void
    {
        $product = Product::factory()->create();

        $this->expectException(QueryException::class);
        DB::table('products')->where('id', $product->id)->update(['rating' => 11]);
    }

    public function test_affiliate_links_must_use_https(): void
    {
        $this->expectException(QueryException::class);
        AffiliateLink::factory()->create(['destination_url' => 'http://shop.example/item']);
    }

    public function test_a_product_can_have_only_one_primary_affiliate_link(): void
    {
        $product = Product::factory()->create();
        AffiliateLink::factory()->primary()->create(['product_id' => $product->id]);
        AffiliateLink::factory()->create(['product_id' => $product->id]); // non-primary is fine

        $this->expectException(QueryException::class);
        AffiliateLink::factory()->primary()->create(['product_id' => $product->id]);
    }

    public function test_a_category_with_products_cannot_be_deleted(): void
    {
        $product = Product::factory()->create();

        $this->expectException(QueryException::class);
        $product->category->delete();
    }

    public function test_an_unused_category_can_be_deleted(): void
    {
        $category = Category::factory()->create();

        $this->assertTrue($category->delete());
    }

    public function test_deleting_a_product_cascades_images_and_links_but_keeps_click_history(): void
    {
        $product = Product::factory()->create();
        $image = ProductImage::factory()->create(['product_id' => $product->id]);
        $link = AffiliateLink::factory()->create(['product_id' => $product->id]);
        $click = AffiliateClick::factory()->create(['product_id' => $product->id, 'affiliate_link_id' => $link->id]);

        $product->delete();

        $this->assertModelMissing($image);
        $this->assertModelMissing($link);
        $this->assertModelExists($click);
        $this->assertNull($click->fresh()->product_id);
        $this->assertNull($click->fresh()->affiliate_link_id);
    }

    public function test_media_in_use_by_a_product_image_cannot_be_deleted(): void
    {
        $media = Media::factory()->create();
        ProductImage::factory()->create(['media_id' => $media->id]);

        $this->expectException(QueryException::class);
        $media->delete();
    }

    public function test_a_product_cannot_be_attached_to_the_same_article_twice(): void
    {
        $article = Article::factory()->create();
        $product = Product::factory()->create();
        $article->products()->attach($product->id);

        $this->expectException(QueryException::class);
        $article->products()->attach($product->id);
    }

    public function test_a_product_featured_in_an_article_cannot_be_hard_deleted(): void
    {
        $article = Article::factory()->create();
        $product = Product::factory()->create();
        $article->products()->attach($product->id);

        $this->expectException(QueryException::class);
        $product->delete();
    }
}
