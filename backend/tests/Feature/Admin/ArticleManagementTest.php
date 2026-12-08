<?php

namespace Tests\Feature\Admin;

use App\Models\AdminActivity;
use App\Models\AffiliateClick;
use App\Models\Article;
use App\Models\Category;
use App\Models\Media;
use App\Models\Product;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ArticleManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $writer;

    protected function setUp(): void
    {
        parent::setUp();

        $this->writer = User::factory()->create();
        $this->actingAs($this->writer, 'web');
    }

    /** @return array<string, mixed> */
    private function payload(array $overrides = []): array
    {
        return [
            'title' => 'How to Style a Linen Shirt',
            'type' => 'tutorial',
            'excerpt' => 'Five easy outfits.',
            'content' => '<h2>Overview</h2><p>Linen is easy.</p>',
            'status' => 'draft',
            ...$overrides,
        ];
    }

    public function test_creating_an_article_cleans_its_html_and_saves_tags_and_picks_in_order(): void
    {
        $existing = Tag::factory()->create(['name' => 'Capsule Wardrobe', 'slug' => 'capsule-wardrobe']);
        [$first, $second] = Product::factory()->count(2)->create();

        $response = $this->postJson('/api/v1/admin/articles', $this->payload([
            'content' => '<h2>Overview</h2><p onclick="x()">Linen is easy.</p><script>alert(1)</script>',
            'tags' => ['capsule wardrobe', 'Summer'],
            'products' => [
                ['product_id' => $second->id, 'note' => 'Best overall'],
                ['product_id' => $first->id],
            ],
        ]));

        $response->assertCreated()
            ->assertJsonPath('data.slug', 'how-to-style-a-linen-shirt')
            ->assertJsonPath('data.content', '<h2>Overview</h2><p>Linen is easy.</p>')
            ->assertJsonPath('data.author.id', $this->writer->id)
            ->assertJsonPath('data.products.0.id', $second->id)
            ->assertJsonPath('data.products.0.note', 'Best overall')
            ->assertJsonPath('data.products.1.id', $first->id)
            ->assertJsonCount(2, 'data.tags');

        // "capsule wardrobe" reused the existing tag instead of creating a twin.
        $this->assertSame(2, Tag::query()->count());
        $this->assertContains($existing->id, Article::query()->sole()->tags()->pluck('tags.id'));
    }

    public function test_publishing_without_a_date_publishes_now(): void
    {
        $response = $this->postJson('/api/v1/admin/articles', $this->payload(['status' => 'published']));

        $response->assertCreated()->assertJsonPath('data.status', 'published')->assertJsonPath('data.is_live', true);
        $this->assertNotNull(Article::query()->sole()->published_at);
    }

    public function test_a_future_publish_date_becomes_a_schedule(): void
    {
        $response = $this->postJson('/api/v1/admin/articles', $this->payload([
            'status' => 'published',
            'published_at' => now()->addDay()->toIso8601String(),
        ]));

        $response->assertCreated()->assertJsonPath('data.status', 'scheduled')->assertJsonPath('data.is_live', false);
    }

    public function test_scheduling_needs_a_future_date(): void
    {
        $this->postJson('/api/v1/admin/articles', $this->payload(['status' => 'scheduled']))
            ->assertUnprocessable()->assertJsonValidationErrors(['published_at' => 'Choose when the article should go live.']);

        $this->postJson('/api/v1/admin/articles', $this->payload(['status' => 'scheduled', 'published_at' => now()->subHour()->toIso8601String()]))
            ->assertUnprocessable()->assertJsonValidationErrors(['published_at' => 'A scheduled date must be in the future.']);
    }

    public function test_invalid_articles_are_rejected(): void
    {
        $product = Product::factory()->create();

        $this->postJson('/api/v1/admin/articles', $this->payload([
            'title' => '',
            'type' => 'opinion',
            'products' => [['product_id' => $product->id], ['product_id' => $product->id]],
        ]))->assertUnprocessable()->assertJsonValidationErrors(['title', 'type', 'products.1.product_id']);
    }

    public function test_index_filters_by_status_and_tag(): void
    {
        $tag = Tag::factory()->create();
        $tagged = Article::factory()->published()->create();
        $tagged->tags()->attach($tag);
        Article::factory()->published()->create();
        Article::factory()->create();

        $this->getJson('/api/v1/admin/articles?status=draft')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson("/api/v1/admin/articles?tag_id={$tag->id}")->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $tagged->id)
            ->assertJsonMissingPath('data.0.content');
    }

    public function test_changing_only_the_picks_is_still_logged(): void
    {
        $article = Article::factory()->create();
        $product = Product::factory()->create();

        $this->putJson("/api/v1/admin/articles/{$article->id}", [
            ...$article->only(['title', 'slug', 'excerpt']),
            'type' => $article->type->value,
            'content' => $article->content,
            'status' => 'draft',
            'products' => [['product_id' => $product->id, 'note' => 'Best value']],
        ])->assertOk()->assertJsonPath('data.products.0.note', 'Best value');

        $this->assertSame('updated', AdminActivity::query()->latest('id')->value('action'));
    }

    public function test_preview_shows_a_draft_as_the_public_page_would_with_only_published_picks(): void
    {
        $article = Article::factory()->for(Category::factory())->create(['title' => 'Draft Edit']);
        $live = Product::factory()->published()->create();
        $draft = Product::factory()->create();
        $article->products()->attach([$live->id => ['display_order' => 0], $draft->id => ['display_order' => 1]]);

        $response = $this->getJson("/api/v1/admin/articles/{$article->id}/preview");

        $response->assertOk()
            ->assertJsonPath('data.title', 'Draft Edit')
            ->assertJsonCount(1, 'data.products')
            ->assertJsonPath('data.products.0.slug', $live->slug)
            ->assertJsonPath('related.articles', []);
    }

    public function test_guests_cannot_preview(): void
    {
        $article = Article::factory()->create();
        auth('web')->logout();

        $this->getJson("/api/v1/admin/articles/{$article->id}/preview")->assertUnauthorized();
    }

    public function test_an_article_with_click_history_is_archived_not_deleted(): void
    {
        $clicked = Article::factory()->published()->create();
        AffiliateClick::factory()->create(['article_id' => $clicked->id]);
        $unused = Article::factory()->create();

        $this->deleteJson("/api/v1/admin/articles/{$clicked->id}")->assertConflict();
        $this->deleteJson("/api/v1/admin/articles/{$unused->id}")->assertNoContent();

        $this->assertModelExists($clicked);
        $this->assertModelMissing($unused);
    }

    public function test_an_image_used_inside_article_text_cannot_be_deleted(): void
    {
        $media = Media::factory()->create();
        Article::factory()->create(['content' => '<p><img src="https://res.cloudinary.com/demo/image/upload/'.$media->cloudinary_public_id.'.jpg" alt="x"></p>']);

        $this->deleteJson("/api/v1/admin/media/{$media->id}")->assertConflict();
    }
}
