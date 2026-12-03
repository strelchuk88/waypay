DC := docker compose
ENV_FILE := .env
COMPOSE_FILES := -f docker_compose/backend.yaml -f docker_compose/frontend.yaml -f docker_compose/storage.yaml

.PHONY: up down ps logs tunnel

app:
	$(DC) --env-file $(ENV_FILE) $(COMPOSE_FILES) up -d --build

logs:
	$(DC) --env-file $(ENV_FILE) $(COMPOSE_FILES) logs -f

tunnel:
	cloudflared tunnel --url http://127.0.0.1:8080
