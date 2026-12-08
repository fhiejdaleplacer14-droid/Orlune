<?php

namespace Tests\Feature\Admin;

use App\Models\AdminActivity;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ActivityLogTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_changes_are_logged_with_who_did_what_to_which_record(): void
    {
        $editor = User::factory()->create(['name' => 'Dale']);
        $this->actingAs($editor, 'web');

        $this->postJson('/api/v1/admin/categories', ['name' => 'Outerwear', 'status' => 'active'])->assertCreated();

        $this->assertDatabaseHas('admin_activities', [
            'user_id' => $editor->id,
            'action' => 'created',
            'subject_type' => 'category',
            'subject_label' => 'Outerwear',
        ]);
    }

    public function test_a_status_change_is_logged_as_what_it_means(): void
    {
        $this->actingAs(User::factory()->create(), 'web');
        $product = Product::factory()->create();

        $this->putJson("/api/v1/admin/products/{$product->id}", [
            ...$product->only(['category_id', 'name', 'slug', 'short_description', 'description']),
            'status' => 'published',
        ])->assertOk();

        $this->assertSame('published', AdminActivity::query()->latest('id')->value('action'));
    }

    public function test_changes_made_without_a_signed_in_admin_are_not_logged(): void
    {
        Category::factory()->create();

        $this->assertDatabaseCount('admin_activities', 0);
    }

    public function test_the_dashboard_lists_the_latest_ten_changes_newest_first(): void
    {
        $this->actingAs(User::factory()->create(['name' => 'Dale']), 'web');
        Category::factory()->count(11)->sequence(fn ($sequence) => ['name' => 'Category '.$sequence->index])->create();

        $response = $this->getJson('/api/v1/admin/dashboard');

        $response->assertOk()
            ->assertJsonCount(10, 'data.recent_activity')
            ->assertJsonPath('data.recent_activity.0.subject_label', 'Category 10')
            ->assertJsonPath('data.recent_activity.0.action', 'created')
            ->assertJsonPath('data.recent_activity.0.user', 'Dale');
    }
}
