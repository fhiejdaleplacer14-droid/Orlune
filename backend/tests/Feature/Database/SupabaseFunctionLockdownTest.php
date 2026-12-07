<?php

namespace Tests\Feature\Database;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * Simulates the Supabase role setup locally and proves the function lockdown migration stops
 * the public `anon` / `authenticated` API roles from calling functions in the public schema.
 */
class SupabaseFunctionLockdownTest extends TestCase
{
    use RefreshDatabase;

    private const MIGRATION = 'database/migrations/2026_12_07_112309_revoke_public_execute_on_supabase_functions.php';

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['anon', 'authenticated'] as $role) {
            DB::statement("DO $$ BEGIN CREATE ROLE {$role} NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$");
        }
    }

    public function test_existing_security_definer_function_is_no_longer_executable_by_api_roles(): void
    {
        $this->createSecurityDefinerFunction('rls_auto_enable_probe');
        $this->assertTrue($this->canExecute('anon', 'rls_auto_enable_probe'), 'precondition: PUBLIC execute is the PostgreSQL default');

        (require base_path(self::MIGRATION))->up();

        $this->assertFalse($this->canExecute('anon', 'rls_auto_enable_probe'));
        $this->assertFalse($this->canExecute('authenticated', 'rls_auto_enable_probe'));
        $this->assertTrue($this->canExecute($this->currentRole(), 'rls_auto_enable_probe'));
    }

    public function test_functions_created_after_lockdown_are_not_executable_by_api_roles(): void
    {
        (require base_path(self::MIGRATION))->up();

        $this->createSecurityDefinerFunction('future_function_probe');

        $this->assertFalse($this->canExecute('anon', 'future_function_probe'));
        $this->assertFalse($this->canExecute('authenticated', 'future_function_probe'));
    }

    private function createSecurityDefinerFunction(string $name): void
    {
        DB::statement("CREATE FUNCTION public.{$name}() RETURNS integer LANGUAGE sql SECURITY DEFINER AS 'SELECT 1'");
    }

    private function canExecute(string $role, string $function): bool
    {
        return (bool) DB::selectOne('SELECT has_function_privilege(?, ?, ?) AS ok', [$role, "public.{$function}()", 'EXECUTE'])->ok;
    }

    private function currentRole(): string
    {
        return DB::selectOne('SELECT current_user AS name')->name;
    }
}
