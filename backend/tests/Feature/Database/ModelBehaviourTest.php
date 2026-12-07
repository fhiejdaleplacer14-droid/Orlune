<?php

namespace Tests\Feature\Database;

use App\Enums\UserRole;
use App\Models\Article;
use App\Models\Collection;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\MassAssignmentException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModelBehaviourTest extends TestCase
{
    use RefreshDatabase;

    public function test_published_scope_excludes_drafts_archived_and_future_products(): void
    {
        $visible = Product::factory()->published()->create();
        Product::factory()->create();                     // draft
        Product::factory()->archived()->create();
        Product::factory()->publishedInFuture()->create();

        $this->assertSame([$visible->id], Product::published()->pluck('id')->all());
    }

    public function test_scheduled_articles_become_visible_once_their_date_passes(): void
    {
        $due = Article::factory()->scheduled(now()->subMinute())->create();
        Article::factory()->scheduled(now()->addDay())->create();

        $this->assertSame([$due->id], Article::published()->pluck('id')->all());
    }

    public function test_article_reading_time_is_computed_on_save(): void
    {
        $article = Article::factory()->create(['content' => '<p>'.str_repeat('word ', 450).'</p>']);

        $this->assertSame(3, $article->reading_time_minutes); // 450 words / 200 wpm, rounded up
    }

    public function test_article_products_are_ordered_by_display_order(): void
    {
        $article = Article::factory()->create();
        [$a, $b, $c] = Product::factory()->count(3)->create();
        $article->products()->attach([$a->id => ['display_order' => 2], $b->id => ['display_order' => 0], $c->id => ['display_order' => 1]]);

        $this->assertSame([$b->id, $c->id, $a->id], $article->products()->pluck('products.id')->all());
    }

    public function test_collection_products_are_ordered_by_display_order(): void
    {
        $collection = Collection::factory()->create();
        [$a, $b] = Product::factory()->count(2)->create();
        $collection->products()->attach([$a->id => ['display_order' => 5], $b->id => ['display_order' => 1]]);

        $this->assertSame([$b->id, $a->id], $collection->products()->pluck('products.id')->all());
    }

    public function test_full_text_search_matches_words_and_ranks_name_hits_first(): void
    {
        $inDescription = Product::factory()->create(['name' => 'Oak Tray', 'description' => 'Pairs well with a linen napkin.']);
        $inName = Product::factory()->create(['name' => 'Linen Throw Blanket']);
        Product::factory()->create(['name' => 'Ceramic Mug', 'description' => 'Stoneware.', 'short_description' => 'A mug.']);

        $this->assertSame([$inName->id, $inDescription->id], Product::search('linen')->pluck('id')->all());
    }

    public function test_search_input_is_safe_with_special_characters(): void
    {
        Product::factory()->create(['name' => 'Linen Throw']);

        $this->assertCount(0, Product::search("'); DROP TABLE products; --")->get());
        $this->assertSame(1, Product::count());
    }

    public function test_user_role_cannot_be_mass_assigned(): void
    {
        $this->assertFalse((new User)->isFillable('role'));

        // Outside production, strict mode turns the attempt into an error instead of silently ignoring it.
        $this->expectException(MassAssignmentException::class);
        new User(['name' => 'X', 'email' => 'x@example.com', 'password' => 'secret-pass', 'role' => 'admin']);
    }

    public function test_passwords_are_hashed(): void
    {
        $user = User::factory()->create(['password' => 'plain-text-password']);

        $this->assertNotSame('plain-text-password', $user->getRawOriginal('password'));
        $this->assertTrue(password_verify('plain-text-password', $user->getRawOriginal('password')));
    }

    public function test_admin_factory_state_sets_admin_role(): void
    {
        $this->assertSame(UserRole::Admin, User::factory()->admin()->create()->role);
        $this->assertFalse(User::factory()->create()->isAdmin());
    }
}
