DC = docker compose
ENV_FILE = .env
BACKEND_FILE = docker_compose/backend.yaml


.PHONY: app
app:
	${DC} --env-file ${ENV_FILE} -f ${BACKEND_FILE} up --build -d
