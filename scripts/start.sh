#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if ! docker compose version >/dev/null 2>&1; then
  echo 'Нужны Docker Engine и Docker Compose v2. См. README.md.' >&2; exit 1
fi
if ! docker info >/dev/null 2>&1; then
  echo 'Docker не запущен или нет прав. Проверьте docker info и README.md.' >&2; exit 1
fi
[[ -f .env ]] || cp .env.example .env
docker compose up --build -d --wait
printf '\nСайт: http://localhost:3000\nБэкофис: http://localhost:5173\nAPI: http://localhost:4000/api/health\nКлюч редактора — ADMIN_TOKEN в .env\n'
docker compose ps
