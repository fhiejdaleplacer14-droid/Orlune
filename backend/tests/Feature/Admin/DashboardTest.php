<?php

namespace Tests\Feature\Admin;

use App\Models\AffiliateClick;
use App\Models\Article;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_reports_actual_records(): void
    {
        $this->actingAs(User::factory()->create(), 'web');
        $category = Category::factory()->create();
        $popular = Product::factory()->published()->for($category)->create();
        $quiet = Product::factory()->published()->for($category)->create();
        Product::factory()->for($category)->create();
        AffiliateClick::factory()->count(3)->for($popular)->create(['clicked_at' => now()->subDay()]);
        AffiliateClick::factory()->for($quiet)->create(['clicked_at' => now()->subDays(60)]);
        $article = Article::factory()->published()->for($category)->create();
        Article::factory()->for($category)->create();

        $response = $this->getJson('/api/v1/admin/dashboard');

        $response->assertOk()
            ->assertJsonPath('data.totals', [
                'published_products' => 2,
                'articles' => 2,
                'categories' => 1,
                'affiliate_clicks' => 4,
                'page_views_30_days' => 0,
                'unread_messages' => 0,
            ])
            ->assertJsonPath('data.most_clicked_products.period_days', 30)
            ->assertJsonPath('data.most_clicked_products.items', [
                ['id' => $popular->id, 'name' => $popular->name, 'slug' => $popular->slug, 'clicks' => 3],
            ])
            ->assertJsonCount(1, 'data.recent_articles')
            ->assertJsonPath('data.recent_articles.0.id', $article->id);
    }

    public function test_dashboard_requires_sign_in(): void
    {
        $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
    }
}
