<?php

namespace Database\Seeders;

use App\Models\AffiliateClick;
use App\Models\AffiliateLink;
use App\Models\AffiliateProgram;
use App\Models\Article;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Media;
use App\Models\Merchant;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Sample catalogue for local development only.
 * Affiliate URLs use the reserved .example domain; merchant is fictional.
 */
class DevelopmentSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->environment('production')) {
            throw new RuntimeException('DevelopmentSeeder must never run in production.');
        }

        DB::transaction(function () {
            $categories = collect(['Home & Living', 'Kitchen', 'Workspace', 'Style', 'Wellness'])
                ->map(fn ($name) => Category::factory()->create([
                    'name' => $name, 'slug' => Str::slug($name), 'image_media_id' => Media::factory(),
                ]));
            Category::factory()->hidden()->create(['name' => 'Seasonal (hidden)', 'slug' => 'seasonal']);

            $brands = collect(['Atelier North', 'Maison Verre', 'Field & Fold', 'Kova Studio', 'Lumen Works'])
                ->map(fn ($name) => Brand::factory()->create(['name' => $name, 'slug' => Str::slug($name)]));

            $merchant = Merchant::factory()->create([
                'name' => 'Example Marketplace', 'slug' => 'example-marketplace', 'website_url' => 'https://shop.example',
            ]);
            $program = AffiliateProgram::factory()->create(['merchant_id' => $merchant->id, 'program_name' => 'Example Marketplace US']);

            $products = Product::factory()->count(24)->published()
                ->sequence(fn ($s) => [
                    'category_id' => $categories[$s->index % $categories->count()]->id,
                    'brand_id' => $brands[$s->index % $brands->count()]->id,
                ])->create();
            Product::factory()->count(3)->create(['category_id' => $categories[0]->id]);            // drafts
            Product::factory()->archived()->create(['category_id' => $categories[1]->id]);
            Product::factory()->publishedInFuture()->create(['category_id' => $categories[2]->id]);

            $links = [];
            foreach ($products as $product) {
                foreach ([0, 1] as $order) {
                    ProductImage::factory()->create(['product_id' => $product->id, 'media_id' => Media::factory(), 'display_order' => $order]);
                }
                $links[$product->id] = AffiliateLink::factory()->primary()
                    ->create(['product_id' => $product->id, 'affiliate_program_id' => $program->id]);
            }

            $tags = collect(['Minimalism', 'Gift Ideas', 'Small Spaces', 'Sustainable', 'Under $50'])
                ->map(fn ($name) => Tag::factory()->create(['name' => $name, 'slug' => Str::slug($name)]));

            $author = User::where('email', env('ADMIN_EMAIL', 'admin@orlune.test'))->first() ?? User::factory()->admin()->create();
            $articles = Article::factory()->count(8)->published()->create(['user_id' => $author->id, 'cover_media_id' => Media::factory()]);
            Article::factory()->count(2)->create(['user_id' => $author->id]);                       // drafts
            Article::factory()->scheduled()->create(['user_id' => $author->id]);

            foreach ($articles as $article) {
                $article->products()->attach(
                    $products->random(3)->values()->mapWithKeys(fn ($p, $i) => [$p->id => ['display_order' => $i]])
                );
                $article->tags()->attach($tags->random(2)->pluck('id'));
            }

            collect(['Everyday Essentials', 'Minimalist Living', 'Student Favorites', 'Style Discoveries', 'Budget-Friendly Finds'])
                ->each(function ($name) use ($products) {
                    $collection = Collection::factory()->published()->create([
                        'name' => $name, 'slug' => Str::slug($name), 'cover_media_id' => Media::factory(),
                    ]);
                    $collection->products()->attach(
                        $products->random(6)->values()->mapWithKeys(fn ($p, $i) => [$p->id => ['display_order' => $i]])
                    );
                });
            Collection::factory()->create(['name' => 'Draft Collection', 'slug' => 'draft-collection']);

            // A few sample click events so analytics queries have data in development.
            foreach ($products->take(10) as $product) {
                AffiliateClick::factory()->count(random_int(1, 15))->create([
                    'product_id' => $product->id,
                    'affiliate_link_id' => $links[$product->id]->id,
                ]);
            }
        });
    }
}
