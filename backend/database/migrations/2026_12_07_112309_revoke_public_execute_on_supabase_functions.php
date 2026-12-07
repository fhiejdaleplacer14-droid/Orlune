<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Closes the gap the Supabase security advisor reported after the Data API lockdown (100016).
 *
 * PostgreSQL lets PUBLIC execute every new function, and `anon` / `authenticated` inherit
 * that grant. Revoking from those two roles alone (as 100016 does) therefore leaves functions
 * callable through `/rest/v1/rpc/...`. Supabase itself created one such function in this
 * project: `public.rls_auto_enable()`, a SECURITY DEFINER helper for its "auto-enable RLS"
 * event trigger. Event triggers do not check EXECUTE when they fire, so the trigger keeps working.
 *
 * This migration:
 *  1. revokes EXECUTE on every existing public function from PUBLIC, anon and authenticated;
 *  2. stops functions this role creates in future from being executable by PUBLIC.
 *     The PUBLIC default is global, so it cannot be revoked per schema (IN SCHEMA).
 *
 * The migrating role owns its functions and keeps EXECUTE, so the application is unaffected.
 * On databases without Supabase's roles (local Docker, tests, Neon) this is a no-op.
 */
return new class extends Migration
{
    /** Supabase API roles that must never reach ORLUNE data. */
    private const API_ROLES = ['anon', 'authenticated'];

    public function up(): void
    {
        $roles = $this->existingApiRoles();
        if ($roles === []) {
            return;
        }

        $grantees = implode(', ', ['PUBLIC', ...array_map(fn (string $role): string => '"'.$role.'"', $roles)]);

        DB::statement("REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM {$grantees}");
        DB::statement('ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC');
    }

    /** Intentionally irreversible: re-opening functions to the Data API must be a deliberate, reviewed change. */
    public function down(): void
    {
        //
    }

    /** @return list<string> */
    private function existingApiRoles(): array
    {
        return DB::table('pg_roles')->whereIn('rolname', self::API_ROLES)->pluck('rolname')->all();
    }
};
