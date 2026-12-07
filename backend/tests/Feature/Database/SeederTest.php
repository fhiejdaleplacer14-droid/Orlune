<?php

namespace Tests\Feature\Database;

use App\Enums\UserRole;
use App\Models\AffiliateLink;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DevelopmentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use RuntimeException;
use Tests\TestCase;

class SeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_full_seed_runs_and_creates_an_admin_and_sample_data(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(UserRole::Admin, User::where('email', 'admin@orlune.test')->firstOrFail()->role);
        $this->assertGreaterThan(0, Product::published()->count());
        $this->assertGreaterThan(0, Product::where('status', 'draft')->count());
    }

    public function test_seeded_affiliate_links_never_point_at_real_domains(): void
    {
        $this->seed(DatabaseSeeder::class);

        AffiliateLink::pluck('destination_url')->each(
            fn ($url) => $this->assertStringStartsWith('https://shop.example/', $url)
        );
    }

    public function test_development_seeder_refuses_to_run_in_production(): void
    {
        $this->app->detectEnvironment(fn () => 'production');

        $this->expectException(RuntimeException::class);
        (new DevelopmentSeeder)->run();
    }
}
