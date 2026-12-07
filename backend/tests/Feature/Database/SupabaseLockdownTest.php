<?php

namespace Tests\Feature\Database;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * Simulates Supabase's default grants locally and proves the lockdown migration removes
 * every path for the public `anon` / `authenticated` API roles to reach ORLUNE data.
 */
class SupabaseLockdownTest extends TestCase
{
    use RefreshDatabase;

    private const MIGRATION = 'database/migrations/2026_12_07_100016_lock_down_supabase_data_api.php';

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['anon', 'authenticated'] as $role) {
            DB::statement("DO $$ BEGIN CREATE ROLE {$role} NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$");
            // What Supabase does by default: full access to everything in public.
            DB::statement("GRANT ALL ON ALL TABLES IN SCHEMA public TO {$role}");
            DB::statement("ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO {$role}");
        }
    }

    public function test_lockdown_revokes_api_roles_and_enables_row_level_security(): void
    {
        $this->assertTrue($this->can('anon', 'products', 'SELECT'), 'precondition: simulated Supabase grant');

        (require base_path(self::MIGRATION))->up();

        foreach (['products', 'affiliate_links', 'affiliate_clicks', 'users', 'site_settings'] as $table) {
            foreach (['SELECT', 'INSERT', 'UPDATE', 'DELETE'] as $privilege) {
                $this->assertFalse($this->can('anon', $table, $privilege), "anon can {$privilege} {$table}");
                $this->assertFalse($this->can('authenticated', $table, $privilege), "authenticated can {$privilege} {$table}");
            }
        }

        $withoutRls = DB::table('pg_tables')->where('schemaname', 'public')->where('rowsecurity', false)->pluck('tablename');
        $this->assertEmpty($withoutRls, 'tables without RLS: '.$withoutRls->implode(', '));
    }

    public function test_tables_created_after_lockdown_get_no_api_grants(): void
    {
        (require base_path(self::MIGRATION))->up();

        DB::statement('CREATE TABLE public.future_feature (id bigint)');

        $this->assertFalse($this->can('anon', 'future_feature', 'SELECT'));
        $this->assertFalse($this->can('authenticated', 'future_feature', 'SELECT'));
    }

    public function test_application_still_has_full_access_after_lockdown(): void
    {
        (require base_path(self::MIGRATION))->up();

        $product = Product::factory()->published()->create();

        $this->getJson("/api/v1/products/{$product->slug}")->assertOk();
    }

    private function can(string $role, string $table, string $privilege): bool
    {
        return (bool) DB::selectOne('SELECT has_table_privilege(?, ?, ?) AS ok', [$role, "public.{$table}", $privilege])->ok;
    }
}
