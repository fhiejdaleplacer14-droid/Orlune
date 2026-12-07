# ORLUNE — Deployment

> Phase 7 completes this document. The production database was set up early (2026-12-07) at the owner's request.

## Production Database (Supabase)

| Setting | Value |
|---|---|
| Provider | Supabase (plan: confirm in the dashboard before launch) |
| Project | `Pinte affiliate` (ref `zvdmujoodvnthtubotdp`) |
| PostgreSQL | 17 (matches local Docker) |
| Schema | `public` |
| Access | Laravel API only. The Supabase Data API (PostgREST) is locked out, see [Security](#security-notes). |

Only the database is used. ORLUNE does not use Supabase Auth, Storage, Realtime or Edge Functions; the Laravel API owns all of that.

### Connection strings

Stored in `backend/.env.production` (**git-ignored, never commit**). Copy these into the API host's environment variables at deploy time.

Use the **Session pooler** URI (Dashboard → Connect → Session pooler, port `5432`) for both variables:

| Variable | Use |
|---|---|
| `DB_URL` | Normal app traffic. |
| `DB_URL_UNPOOLED` | Migrations, `pg_dump` / `pg_restore`. |

Why the session pooler:

- The **direct** connection (`db.<ref>.supabase.co`) is IPv6-only unless the paid IPv4 add-on is enabled. Most hosts and home networks need IPv4.
- The **transaction** pooler (port `6543`) does not support the named prepared statements Laravel's PDO driver uses, and is unsafe for migrations.

If the IPv4 add-on is ever enabled, switch `DB_URL_UNPOOLED` to the direct connection.

Laravel reads `DB_URL` directly. Set `DB_CONNECTION=pgsql` on the host too. Append `?sslmode=require` to both URIs if the dashboard copy doesn't include it.

### Running migrations

```bash
make migrate-prod-status   # what has run
make migrate-prod          # apply pending migrations (APP_ENV=production, DB_URL_UNPOOLED)
```

Without `make`, run the command shown in the [Makefile](../Makefile), substituting `DB_URL_UNPOOLED`.

**Before a risky migration** (dropping or renaming columns, large data changes), take a `pg_dump` first and run the migration against the local Docker database with a copy of production data. Supabase branching is a paid feature and is not set up.

`DevelopmentSeeder` refuses to run when `APP_ENV=production`, so sample data can't reach this database. Only `SiteSettingsSeeder` is run there:

```bash
docker compose exec -T -e APP_ENV=production -e DB_URL="<DB_URL_UNPOOLED>" backend \
  php artisan db:seed --class=SiteSettingsSeeder --force
```

### Current state (2026-12-07)

**Empty. Migrations not run yet.** Waiting for the Session pooler URI to be added to `backend/.env.production`. Then:

1. `make migrate-prod`, then `make migrate-prod-status` (all 19 migrations should show `Ran`).
2. Seed `SiteSettingsSeeder` only.
3. Check that `anon` and `authenticated` have no privileges on any `public` table, and that RLS is on for every table.
4. Run the Supabase security and performance advisors and fix or record each finding here.

The first admin user is created in Phase 3.

### Backups

Confirm what the project's plan includes on Dashboard → Database → Backups. Before launch, set up at least one of:

1. a scheduled logical backup (`pg_dump` over the session pooler URI to off-site storage), or
2. a plan with daily backups / point-in-time recovery.

To be decided in Phase 7.

### Security notes

- **Data API lockdown.** Supabase grants `ALL` on new `public` tables to the `anon` and `authenticated` roles by default, which would expose every table through the public REST API. Migration `2026_12_07_100016_lock_down_supabase_data_api.php` revokes those grants, changes the default privileges so future tables aren't exposed, and enables RLS on every table with no policies. It is a no-op on databases without those roles (local Docker, CI). Covered by `SupabaseLockdownTest`.
- Optionally disable the Data API entirely (Dashboard → Project Settings → Data API), since nothing uses it.
- The database password is only in `backend/.env.production` and the host's environment. Rotate it (Dashboard → Project Settings → Database → Reset password) if it is ever shared, then update both places.
- In Phase 7, consider a least-privilege role for the app (DML only) and keep the owner role for migrations.
- Enable network restrictions (Dashboard → Database → Network restrictions) once the API host's egress IPs are known.

### Unused Neon project

A Neon project `ORLUNE` (`noisy-rice-89781125`, `aws-us-east-1`) was created by mistake before Supabase was chosen. It holds only the empty schema and is not used. Delete it from the Neon Console when convenient.
