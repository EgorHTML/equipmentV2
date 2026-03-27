.PHONY: help dev dev-detach dev-down dev-logs dev-rebuild prod prod-detach prod-down prod-logs prod-rebuild clean

COMPOSE_DEV = docker compose -f docker-compose.dev.yml
COMPOSE_PROD = docker compose -f docker-compose.prod.yml

help:
	@echo "Доступные команды:"
	@echo "  make dev              - Запустить разработку (foreground)"
	@echo "  make dev-detach       - Запустить разработку в фоне"
	@echo "  make dev-down         - Остановить разработку"
	@echo "  make dev-logs         - Логи разработки"
	@echo "  make dev-rebuild      - Пересобрать и запустить разработку"
	@echo "  make prod             - Запустить продакшен (foreground)"
	@echo "  make prod-detach      - Запустить продакшен в фоне"
	@echo "  make prod-down        - Остановить продакшен"
	@echo "  make prod-logs        - Логи продакшена"
	@echo "  make prod-rebuild     - Пересобрать и запустить продакшен"
	@echo "  make clean            - Остановить всё и удалить тома"

dev:
	$(COMPOSE_DEV) up

dev-detach:
	$(COMPOSE_DEV) up -d

dev-down:
	$(COMPOSE_DEV) down

dev-logs:
	$(COMPOSE_DEV) logs -f

dev-rebuild:
	$(COMPOSE_DEV) up --build

prod:
	$(COMPOSE_PROD) up

prod-detach:
	$(COMPOSE_PROD) up -d

prod-down:
	$(COMPOSE_PROD) down

prod-logs:
	$(COMPOSE_PROD) logs -f

prod-rebuild:
	$(COMPOSE_PROD) up --build

clean:
	$(COMPOSE_DEV) down -v
	$(COMPOSE_PROD) down -v
	docker system prune -f
