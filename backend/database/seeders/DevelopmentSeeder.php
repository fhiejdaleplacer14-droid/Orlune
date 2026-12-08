<?php

namespace Database\Seeders;

use App\Enums\ArticleType;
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
 * Sample fashion and outfit-styling content for local development only.
 * Names and titles are realistic so the design can be judged; body text is placeholder.
 * Affiliate URLs use the reserved .example domain; merchant and brands are fictional.
 */
class DevelopmentSeeder extends Seeder
{
    /** @var array<string, list<string>> Product names per category, in display order. */
    private const PRODUCTS = [
        'Clothing' => ['Relaxed Linen Shirt', 'Wide-Leg Tailored Trousers', 'Merino Crew Sweater', 'Classic Trench Coat', 'Straight-Leg Jeans'],
        'Shoes' => ['Minimal White Sneakers', 'Leather Penny Loafers', 'Suede Chelsea Boots', 'Flat Leather Sandals', 'Canvas Slip-Ons'],
        'Bags' => ['Everyday Leather Tote', 'Mini Crossbody Bag', 'Canvas Weekender', 'Structured Work Bag', 'Woven Straw Bag'],
        'Jewelry' => ['Gold Hoop Earrings', 'Layered Chain Necklace', 'Classic Signet Ring', 'Pearl Stud Earrings', 'Slim Cuff Bracelet'],
        'Accessories' => ['Silk Square Scarf', 'Leather Belt', 'Tortoiseshell Sunglasses', 'Cashmere Beanie'],
    ];

    /** @var list<array{string, ArticleType}> */
    private const ARTICLES = [
        ['How to Build a Capsule Wardrobe in 10 Pieces', ArticleType::Tutorial],
        ['The Best White Sneakers for Everyday Outfits', ArticleType::BuyingGuide],
        ['Relaxed Linen Shirt Review: Worth It for Summer?', ArticleType::Review],
        ['Gold or Silver Jewelry: Which Suits Your Style?', ArticleType::Comparison],
        ['Five Work-to-Weekend Outfits With One Blazer', ArticleType::Tutorial],
        ['Our Favourite Everyday Tote Bags', ArticleType::Recommendation],
        ['What to Pack for a Rainy City Weekend', ArticleType::Lifestyle],
        ['How to Style Wide-Leg Trousers', ArticleType::BuyingGuide],
    ];

    public function run(): void
    {
        if (app()->environment('production')) {
            throw new RuntimeException('DevelopmentSeeder must never run in production.');
        }

        DB::transaction(function () {
            $categories = collect(array_keys(self::PRODUCTS))
                ->map(fn ($name) => Category::factory()->create([
                    'name' => $name, 'slug' => Str::slug($name), 'image_media_id' => Media::factory(),
                ]));
            Category::factory()->hidden()->create(['name' => 'Seasonal (hidden)', 'slug' => 'seasonal']);

            $brands = collect(['Atelier North', 'Field & Fold', 'Kova Studio', 'Maison Ligne', 'Common Thread'])
                ->map(fn ($name) => Brand::factory()->create(['name' => $name, 'slug' => Str::slug($name)]));

            $merchant = Merchant::factory()->create([
                'name' => 'Example Marketplace', 'slug' => 'example-marketplace', 'website_url' => 'https://shop.example',
            ]);
            $program = AffiliateProgram::factory()->create(['merchant_id' => $merchant->id, 'program_name' => 'Example Marketplace US']);

            $products = $categories->flatMap(fn (Category $category) => collect(self::PRODUCTS[$category->name])
                ->map(fn (string $name, int $index) => Product::factory()->published()->create([
                    'name' => $name,
                    'slug' => Str::slug($name),
                    'category_id' => $category->id,
                    'brand_id' => $brands[($index + $category->id) % $brands->count()]->id,
                ])));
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

            $tags = collect(['Capsule Wardrobe', 'Workwear', 'Weekend', 'Minimalist', 'Travel', 'Gift Ideas'])
                ->map(fn ($name) => Tag::factory()->create(['name' => $name, 'slug' => Str::slug($name)]));

            $author = User::where('email', env('ADMIN_EMAIL', 'admin@orlune.test'))->first() ?? User::factory()->admin()->create();
            $articles = collect(self::ARTICLES)->map(fn (array $article) => Article::factory()->published()->create([
                'user_id' => $author->id,
                'cover_media_id' => Media::factory(),
                'title' => $article[0],
                'slug' => Str::slug($article[0]),
                'type' => $article[1],
                'content' => $this->articleBody(),
            ]));
            Article::factory()->count(2)->create(['user_id' => $author->id]);                       // drafts
            Article::factory()->scheduled()->create(['user_id' => $author->id]);

            $notes = ['Best overall', 'Best value', 'Editor’s pick', null];
            foreach ($articles as $article) {
                $article->products()->attach(
                    $products->random(4)->values()->mapWithKeys(fn ($p, $i) => [$p->id => ['display_order' => $i, 'note' => $notes[$i]]])
                );
                $article->tags()->attach($tags->random(2)->pluck('id'));
            }

            collect(['Capsule Wardrobe Essentials', 'Work to Weekend', 'Everyday Minimal', 'The Summer Edit', 'Gift Ideas'])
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

    /** Placeholder body with real section headings, so the table of contents has something to show. */
    private function articleBody(): string
    {
        return collect(['Overview', 'How to wear it', 'What to look for', 'Our picks'])
            ->map(fn (string $heading) => "<h2>{$heading}</h2>\n".collect(fake()->paragraphs(2))->map(fn ($p) => "<p>{$p}</p>")->implode("\n"))
            ->implode("\n");
    }
}
