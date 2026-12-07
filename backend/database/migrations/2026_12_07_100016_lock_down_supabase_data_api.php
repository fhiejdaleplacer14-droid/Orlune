<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Supabase exposes the `public` schema through its auto-generated Data API (PostgREST),
 * and by default grants ALL privileges on new tables to the `anon` and `authenticated` roles.
 * The anon key is public by design, so without this migration anyone could read, change
 * or delete ORLUNE data directly, bypassing Laravel's validation and authorization.
 *
 * ORLUNE never uses the Data API: all access goes through Laravel. This migration:
 *  1. revokes every privilege anon/authenticated hold on existing tables, sequences, functions;
 *  2. changes default privileges so FUTURE tables never receive those grants;
 *  3. enables row-level security on every public table (second barrier; no policies = no rows).
 *
 * Laravel connects as `postgres` (table owner, BYPASSRLS), so the application is unaffected.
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

        $list = implode(', ', array_map(fn ($r) => '"'.$r.'"', $roles));

        DB::statement("REVOKE ALL ON ALL TABLES IN SCHEMA public FROM {$list}");
        DB::statement("REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM {$list}");
        DB::statement("REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM {$list}");

        DB::statement("ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM {$list}");
        DB::statement("ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM {$list}");
        DB::statement("ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM {$list}");

        foreach ($this->publicTables() as $table) {
            DB::statement(sprintf('ALTER TABLE public.%s ENABLE ROW LEVEL SECURITY', $this->quote($table)));
        }
    }

    /** Intentionally irreversible: re-opening the Data API must be a deliberate, reviewed change. */
    public function down(): void
    {
        //
    }

    /** @return list<string> */
    private function existingApiRoles(): array
    {
        return DB::table('pg_roles')->whereIn('rolname', self::API_ROLES)->pluck('rolname')->all();
    }

    /** @return list<string> */
    private function publicTables(): array
    {
        return DB::table('pg_tables')->where('schemaname', 'public')->pluck('tablename')->all();
    }

    private function quote(string $identifier): string
    {
        return '"'.str_replace('"', '""', $identifier).'"';
    }
};
