# 23:59 — Искусство точного времени

Финальная работа по веб-разработке. Продолжение идеи учебного магазина 23:59: теперь каталог использует собственный REST API и единую PostgreSQL вместо получения готового каталога извне. Это демонстрационный каталог, а не работающий интернет-магазин: корзина, платежи, реальные товарные остатки и доставка не входят в задание. Названия моделей, брендов, характеристики и цены демонстрационные; иллюстрации SVG локальные.

## Быстрый запуск на Ubuntu

Нужны Docker Engine и Docker Compose v2. Проверьте:

```bash
docker --version
docker compose version
docker info
```

Если Docker не установлен, следуйте официальной инструкции https://docs.docker.com/engine/install/ubuntu/ . Если Docker установлен, но демон не работает: `sudo systemctl start docker`. При отсутствии прав можно использовать `sudo docker compose ...` (или настроить группу docker по документации; членство в ней эквивалентно root-доступу). Для первоначальной сборки нужны интернет, свободное место и доступ к Docker Hub и npm.

Из корня распакованного проекта:

```bash
bash scripts/start.sh
```

Скрипт копирует `.env.example` в `.env` только если `.env` ещё не существует. PostgreSQL будет создан, миграция применится, начальные данные загрузятся. Повторный запуск сохраняет правки в Docker volume `watch_data`.

| Приложение | Адрес |
|---|---|
| Публичный сайт (Next.js) | http://localhost:3000 |
| Бэкофис (React) | http://localhost:5173 |
| API (Express) | http://localhost:4000/api/health |
| JSON каталога | http://localhost:4000/api/watches |

Ключ редактора по умолчанию: `2359-demo-local` (значение `ADMIN_TOKEN` в `.env`). В бэкофисе он проверяется через API. Для учебного локального запуска порты привязаны к 127.0.0.1. База доступна только в сети Compose.

```bash
docker compose ps             # статус контейнеров
docker compose logs -f api    # ошибки API, Ctrl+C прекращает просмотр логов
docker compose logs -f web    # ошибки Next.js
docker compose stop           # остановить, сохранив данные
docker compose start          # запустить после stop
```

Если нужно пересобрать после изменения исходников: `docker compose up --build -d --wait`. Для полной очистки (необратимо удаляет все записи!) `docker compose down -v`, затем `bash scripts/start.sh`.

## Архитектура

```mermaid
flowchart TD
  B[Браузер посетителя] -->|HTTP HTML| W[Next.js :3000 / SSR]
  E[Браузер редактора] --> A[React :5173 / CSR]
  W -->|GET JSON| S[Express :4000]
  A -->|GET / POST / PATCH JSON| S
  S -->|Prisma Client| D[(PostgreSQL :5432)]
```

Next.js и React — отдельные приложения, со своими `package.json`, кодом, сборкой, контейнерами и портами. Express — единственный сервис с доступом к БД. Next.js обращается к API сервер-сервер по `http://api:4000/api`; React в браузере использует `http://localhost:4000/api`. CORS разрешает origin админки. Порт 5432 не опубликован на хост.

```mermaid
erDiagram
    BRAND ||--o{ WATCH : produces
    CATEGORY ||--o{ WATCH : groups
    BRAND {
        int id PK
        string name UK
        string country
        string description
    }
    CATEGORY {
        int id PK
        string name UK
        string description
    }
    WATCH {
        int id PK
        int brandId FK
        int categoryId FK
        string name
        int price
        int stock
        string movement
        int diameter
        string image
    }
```

У модели один бренд и одна категория; у бренда и категории может быть много моделей. Связи обеспечиваются внешними ключами; `price` — целые рубли; `stock` — неотрицательное количество. Даты `createdAt`/`updatedAt` хранятся во всех таблицах.

## Структура

```text
api/                         Express + TypeScript + Prisma + Zod
  prisma/schema.prisma       модели и связи
  prisma/migrations/         SQL-миграция
  prisma/seed.ts             начальное заполнение пустой БД
  src/index.ts               маршруты, авторизация, ошибки
  src/validation.ts          схемы входных данных
web/                         Next.js App Router + TypeScript
  app/                       публичные страницы
  components/                карточки и каталог
  lib/api.ts                 серверный fetch к API
  public/watches/            локальные SVG
admin/                       React + Vite + TypeScript
  src/App.tsx                списки, формы, вход и состояние
  src/api.ts                 HTTP-клиент
  src/styles.css             стили бэкофиса
scripts/start.sh             сборка и запуск
scripts/smoke.mjs            интеграционные проверки
DEFENSE.md                   сценарий защиты и вопросы
compose.yaml                 независимые сервисы и БД
```

## REST API

Для каждого ресурса (`watches`, `brands`, `categories`):

| Метод | URL | Действие | Успех |
|---|---|---|---|
| GET | `/api/{resource}` | Список | 200 |
| GET | `/api/{resource}/:id` | Одна запись | 200 |
| POST | `/api/{resource}` | Создание | 201 |
| PATCH | `/api/{resource}/:id` | Частичное редактирование | 200 |

Список часов поддерживает `q`, `brandId`, `categoryId`. В ответе часов содержатся объекты `brand` и `category` (Prisma `include`). POST/PATCH требуют `Authorization: Bearer <ADMIN_TOKEN>`. GET `/api/editor` проверяет ключ. GET `/api/health` проверяет доступность БД. Удаление не реализовано намеренно: задание требует чтение, создание, обновление.

```bash
curl -i http://localhost:4000/api/watches/1
curl -i -X PATCH http://localhost:4000/api/watches/1 \
  -H 'Authorization: Bearer 2359-demo-local' \
  -H 'Content-Type: application/json' -d '{"price":29900}'
# Невалидная цена: 400
curl -i -X PATCH http://localhost:4000/api/watches/1 \
  -H 'Authorization: Bearer 2359-demo-local' \
  -H 'Content-Type: application/json' -d '{"price":-10}'
```

`Zod` проверяет типы, диапазоны, обязательные поля, неизвестные поля и пустой PATCH. PostgreSQL проверяет внешние ключи, уникальность и числовые ограничения. Ответы ошибок: 400 (валидация), 401 (ключ), 404 (запись/маршрут), 409 (конфликт уникальности), 500 (непредвиденная ошибка). UI сохраняет введённые значения при ошибке формы.

## Рендеринг

| Страница | Режим | Причина |
|---|---|---|
| `/` | SSR | Актуальные модели в каталоге |
| `/watches` | SSR | Фильтры из URL и актуальные данные |
| `/watches/[id]` | SSR | Текущая цена, наличие, связанные бренд и категория |
| `/brands`, `/categories` | SSR | Изменения редактора видны при новом запросе |
| Бэкофис | CSR | Интерактивные формы и таблицы |

В Next.js `export const dynamic = 'force-dynamic'` и `fetch(...,{cache:'no-store'})` явно исключают статическую генерацию и кэширование данных для этих страниц. Express также отдаёт `Cache-Control: no-store`. При обычной загрузке/обновлении страницы сервер Next.js получает JSON и возвращает HTML с данными, а не пустую оболочку. Уже открытая вкладка не обновляется автоматически. SSG потребовал бы пересборки, ISR — ожидания/инициации регенерации. SSR выбран ради актуальности и простой демонстрации; компромисс — каждый запрос требует доступности API и времени рендера.

## Проверки

```bash
node scripts/smoke.mjs  # Node.js 22+ на хосте, Compose должен быть запущен
```

Тест создаёт бренд, категорию и часы, проверяет редактирование, связи, 400/401/404, поиск, пустой результат и изменение HTML после PATCH. Он оставляет 3 тестовые записи, поэтому лучше выполнять до финальной подготовки базы или на отдельном экземпляре. Код теста не удаляет данные.

Ручные сценарии:
1. Открыть `/watches/1` и админку в разных вкладках. Изменить цену и категорию часов, сохранить, обновить публичную страницу. Проверить новую цену и категорию.
2. Создать новый бренд и категорию, затем часы с ними. Проверить публичные разделы и детальную страницу.
3. Изменить описание бренда. На детальной странице часов после обновления отобразится новое описание.
4. Попробовать отрицательную цену (браузер блокирует). Через curl отправить -10 (сервер возвращает 400). Проверить неверный внешний ключ и дублирование бренда.
5. В каталоге поискать несуществующую модель (пустое состояние). Перейти на `/watches/2147483647` (404).
6. `docker compose stop api` и обновить публичную страницу — понятная ошибка. `docker compose start api`, дождаться healthcheck и обновить страницу. Не забыть восстановить API перед защитой.
7. Перезапустить `docker compose restart api` и убедиться, что изменения сохранены.
8. Открыть исходный HTML (`Ctrl+U`, поиск названия модели) или отключить JavaScript и загрузить публичный сайт. Данные и ссылки видны без клиентского запроса за каталогом.

## Разработка без Docker для приложений (опционально)

Если есть Node 22 и локальный PostgreSQL, можно запустить приложения без Docker. На Ubuntu, если PostgreSQL ещё не настроен:

```bash
sudo apt update
sudo apt install -y postgresql
sudo systemctl start postgresql
sudo -u postgres psql -c "CREATE USER watchshop WITH PASSWORD 'watchshop-local';"
sudo -u postgres psql -c "CREATE DATABASE watchshop OWNER watchshop;"
```

Команды создания выполняются один раз. В корне проекта создайте `api/.env` (отдельно от корневого Compose `.env`):

```dotenv
DATABASE_URL=postgresql://watchshop:watchshop-local@localhost:5432/watchshop?schema=public
ADMIN_TOKEN=2359-demo-local
PORT=4000
```

В отдельных терминалах:

```bash
cd api && npm install && npm run db:generate && npm run db:migrate && npm run db:seed && npm run dev
cd web && npm install && npm run dev
cd admin && npm install && npm run dev
```

Команды `cd` выполняются от корня проекта в каждом новом терминале. API_URL и VITE_API_URL по умолчанию локальные. Для разработки Next.js можно задать `API_URL` в `web/.env.local`, для Vite — `VITE_API_URL` в `admin/.env.local`.

## Публикация

Локальная защита приоритетна. Для внешнего размещения потребуются PostgreSQL, Node-хостинг для API, Next.js с SSR и статический хостинг для админки; задайте публичный HTTPS API URL на сборке Vite, API_URL на Next.js и CORS_ORIGINS для реального origin админки. Не выставляйте текущие локальные секреты в интернет. Замените учебный механизм общего ключа на полноценную авторизацию, rate limiting, HTTPS и безопасное управление секретами перед реальной эксплуатацией. В бэкофисе ссылка на публичный сайт по умолчанию localhost — её нужно заменить или вынести в переменную при размещении. Внешний деплой в поставку не входит.

## Статус проверки исходников

При подготовке архива проверены синтаксис TS/TSX (transpileModule), JSON, YAML, SVG, shell-скрипт и синтаксис теста. Полная установка зависимостей, проверка типов с установленными библиотеками, сборка контейнеров и интеграционный тест не выполнялись: среда подготовки не имела Docker и доступа к npm registry (EAI_AGAIN). Выполните эти проверки на Ubuntu до защиты. Lock-файлы не включены, поскольку зависимости не удалось установить; npm создаст их при локальном `npm install`.
