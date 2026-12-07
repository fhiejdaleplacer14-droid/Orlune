.PHONY: up down restart logs ps migrate test-backend artisan composer npm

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
