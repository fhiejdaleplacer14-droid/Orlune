<?php

namespace Tests\Feature\Admin;

use App\Models\Article;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TagManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create(), 'web');
    }

    public function test_index_lists_tags_with_article_counts(): void
    {
        $tag = Tag::factory()->create(['name' => 'Workwear']);
        $tag->articles()->attach(Article::factory()->count(2)->create());

        $this->getJson('/api/v1/admin/tags')->assertOk()
            ->assertJsonPath('data.0.name', 'Workwear')
            ->assertJsonPath('data.0.articles_count', 2);
    }

    public function test_renaming_a_tag_regenerates_an_empty_slug(): void
    {
        $tag = Tag::factory()->create(['name' => 'Work wear', 'slug' => 'work-wear']);

        $this->putJson("/api/v1/admin/tags/{$tag->id}", ['name' => 'Office Outfits', 'slug' => ''])
            ->assertOk()->assertJsonPath('data.slug', 'office-outfits');
    }

    public function test_deleting_a_tag_keeps_its_articles(): void
    {
        $tag = Tag::factory()->create();
        $article = Article::factory()->create();
        $tag->articles()->attach($article);

        $this->deleteJson("/api/v1/admin/tags/{$tag->id}")->assertNoContent();

        $this->assertModelMissing($tag);
        $this->assertModelExists($article);
    }
}
