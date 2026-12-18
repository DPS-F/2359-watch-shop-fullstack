#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if ! docker compose version >/dev/null 2>&1; then
  echo 'Нужны Docker Engine и Docker Compose v2.' >&2
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo 'Docker не запущен или нет прав. Проверьте docker info.' >&2
  exit 1
fi

if [[ ! -f .env ]]; then
  cp .env.example .env
fi

docker compose up --build -d --wait

printf '\nСайт: http://localhost:3000\n'
printf 'Бэкофис: http://localhost:5173\n'
printf 'API: http://localhost:4000/api/health\n'
printf 'Ключ редактора — ADMIN_TOKEN в .env\n\n'

docker compose ps
