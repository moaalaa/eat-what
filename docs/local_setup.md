# Local Setup — EatWhat

## Prerequisites

- **PHP 8.4+** with `pdo_mysql`, `pdo_sqlite`, `mbstring`, `openssl`, `fileinfo`, `ctype`, `xml` extensions
- **Composer 2+**
- **Node.js 22+** and **npm**
- **MySQL 8.4+** (target local and production database; SQLite `:memory:` is also supported for quick local Pest runs)
- Chromium browser (installed via Playwright for end-to-end tests)

## Fresh Clone Setup

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Configure MySQL 8.4+ credentials in `.env`:

```env
APP_NAME=EatWhat
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=eat_what
DB_USERNAME=root
DB_PASSWORD=
```

Create the `eat_what` database, run migrations, install JS dependencies, and build assets:

```bash
php artisan migrate
npm ci
npm run types:generate
npm run build
npx playwright install chromium
```

For local development with hot reload:

```bash
composer dev
```

## Pre-Commit & CI Checks

Run these commands before committing changes:

```bash
vendor/bin/pint --format agent
npm run check:fix
composer ci:check
npm run test:e2e
```

`composer ci:check` runs:

1. `npm run check` (`vp check` — lint + format via Vite+)
2. `npm run types:check` (`vue-tsc --noEmit`)
3. `npm run test` (`vp test run` — Vitest unit/component tests bundled inside `vite-plus`)
4. `composer rector:check` (`rector process --dry-run` — never modifies files in CI)
5. `composer lint:check` (`pint --parallel --test`)
6. `composer types:check` (`phpstan analyse` at level 7)
7. `php artisan test` (Pest 5 feature & unit suites)

## HTTPS & Planned Offline Architecture

- Production deployments **must** be served over **HTTPS** (required for Service Workers, Cache Storage, and Screen Wake Lock).
- Client-side offline persistence is **not yet active** in Stage 1.
- Starting in Stage 3, structured user-scoped offline data will live under `resources/js/offline/` using **IndexedDB (Dexie)**, and Stage 8 will introduce a **Workbox** service worker strictly for the app shell and versioned static assets.
- Authenticated HTML and private JSON responses are **never** cached in service-worker or shared HTTP caches.
