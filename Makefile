.PHONY: up down restart logs ps migrate test-backend artisan composer npm migrate-prod migrate-prod-status

# Supabase session-pooler URL (DB_URL_UNPOOLED) from the git-ignored backend/.env.production.
PROD_DB_URL = $(shell grep '^DB_URL_UNPOOLED=' backend/.env.production | cut -d'"' -f2)

up:
	docker compose up -d --build

down:
	docker compose down

restart:
	docker compose restart

logs:
	docker compose logs -f

ps:
	docker compose ps

migrate:
	docker compose exec backend php artisan migrate

test-backend:
	docker compose exec backend php artisan test

# Usage: make artisan c="route:list"
artisan:
	docker compose exec backend php artisan $(c)

# Usage: make composer c="require foo/bar"
composer:
	docker compose exec backend composer $(c)

# Usage: make npm c="install lucide-react"
npm:
	docker compose exec frontend npm $(c)

# Production database (Supabase). Back up before risky migrations (docs/07-deployment.md).
migrate-prod:
	docker compose exec -T -e APP_ENV=production -e DB_URL="$(PROD_DB_URL)" backend php artisan migrate --force

migrate-prod-status:
	docker compose exec -T -e APP_ENV=production -e DB_URL="$(PROD_DB_URL)" backend php artisan migrate:status
