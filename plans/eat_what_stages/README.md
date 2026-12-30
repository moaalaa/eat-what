# EatWhat — Staged Implementation Tracker

## Header Metadata

- **Source specs:**
  - [plans/README.md](../README.md)
  - [plans/phases/phase-01-foundation.md](../phases/phase-01-foundation.md)
  - [plans/phases/phase-02-core-domain.md](../phases/phase-02-core-domain.md)
  - [plans/phases/phase-03-pantry-inventory.md](../phases/phase-03-pantry-inventory.md)
  - [plans/phases/phase-04-recipes-import.md](../phases/phase-04-recipes-import.md)
  - [plans/phases/phase-05-meal-planning-shopping.md](../phases/phase-05-meal-planning-shopping.md)
  - [plans/phases/phase-06-cooking-mode.md](../phases/phase-06-cooking-mode.md)
  - [plans/phases/phase-07-pwa-offline.md](../phases/phase-07-pwa-offline.md)
  - [plans/phases/phase-08-hardening-release.md](../phases/phase-08-hardening-release.md)
- **Reference docs & rules audited:**
  - [README.md](../../README.md)
  - [AGENTS.md](../../AGENTS.md)
  - `.ai/guidelines/database_conventions.md`, `.ai/guidelines/feature_docs.md`, `.ai/guidelines/ui-design.md`
  - `composer.json`, `composer.lock`, `package.json`, `vite.config.ts`, `phpstan.neon`, `rector.php`, `pint.json`, `phpunit.xml`, `tsconfig.json`, `components.json`, `.github/workflows/tests.yml`
  - `config/{app,database,data,inertia,wayfinder}.php`, `bootstrap/app.php`, `routes/web.php`, `app/**`, `database/**`, `resources/**`, `tests/**`
- **Locked decisions record:** [decisions.md](decisions.md) (`Q1`–`Q18`, all confirmed prior to Stage 2).
- **Dependencies:** PHP 8.4+, Composer 2, Node 22+, MySQL 8.4+ (`local`, `CI`, `production`; SQLite `:memory:` for automated tests per `Q18`), modern browser with IndexedDB and Service Worker support.
- **Execution split:** **Phase A (Active — EatWhat v1)** spans Stages 0–9. There is **no Phase B Reserved track** because EatWhat v1 has zero unbuilt external module dependencies. Post-v1 items listed in `phase-08-hardening-release.md` (multi-user household collaboration, barcode scanning and external product catalogs, nutrition/medical recommendations, AI-generated recipes, complex ingredient substitutions, native mobile applications, real-time collaboration and push notifications) are explicitly out of scope for v1 and must not appear in Phase A schemas, enums, models, or services.

## Stage-Gate Rules

1. **Strictly one stage at a time.** Never batch multiple stages in one turn.
2. **Explicit user acceptance before advancing.** Do **not** begin Stage `N+1` until Stage `N` has `User Accepted: Yes` recorded in **both** `plans/eat_what_stages/README.md` and `stage-0N-*.md`.
3. **Stage 0 is strictly read-only.** Do **not** write database migrations, PHP code, tests, config changes, or `docs/` edits during Stage 0. Stage 0 and open decisions `EW-01`–`EW-12` must be explicitly accepted before Stage 1 begins.
4. **Isolate unbuilt dependencies into a Reserved track.** None are needed for EatWhat v1; any future post-v1 module (households, barcodes, nutrition, AI recipes, substitutions, native apps, real-time collab/push) stays completely absent from Phase A models, tables, enums, and services.
5. **Every implementation stage ships complete.** Stages 1–9 must include Pest tests (`Pest\Laravel` function imports, zero `$this->`, reusing `tests/Pest.php` helpers) plus applicable Vitest/Playwright tests, `vendor/bin/pint --dirty --format agent` formatting, PHPStan/Rector/`npm run check`/`npm run types:check` green, and updated feature docs (`docs/<feature>.md`), then **stop** for user acceptance.

## Phase A Stage Tracker (Active)

| Stage | File | Status | User Accepted |
|---|---|---|---|
| Stage 0 | [stage-00-codebase-audit-and-architecture-freeze.md](stage-00-codebase-audit-and-architecture-freeze.md) | Accepted | Yes |
| Stage 1 | [stage-01-foundation-auth-and-tooling.md](stage-01-foundation-auth-and-tooling.md) | Accepted | Yes |
| Stage 2 | [stage-02-core-domain-and-data-model.md](stage-02-core-domain-and-data-model.md) | Pending | No |
| Stage 3 | [stage-03-offline-data-foundation.md](stage-03-offline-data-foundation.md) | Pending | No |
| Stage 4 | [stage-04-pantry-and-inventory.md](stage-04-pantry-and-inventory.md) | Pending | No |
| Stage 5 | [stage-05-recipes-and-json-import.md](stage-05-recipes-and-json-import.md) | Pending | No |
| Stage 6 | [stage-06-meal-planning-and-shopping.md](stage-06-meal-planning-and-shopping.md) | Pending | No |
| Stage 7 | [stage-07-cooking-mode.md](stage-07-cooking-mode.md) | Pending | No |
| Stage 8 | [stage-08-pwa-and-offline-sync.md](stage-08-pwa-and-offline-sync.md) | Pending | No |
| Stage 9 | [stage-09-hardening-and-release.md](stage-09-hardening-and-release.md) | Pending | No |

## Architecture & Reuse Boundaries

### Preserves and Reuses

- **Backend core:** Laravel 13.45 (`app/Providers/AppServiceProvider.php` with `CarbonImmutable`, `DB::prohibitDestructiveCommands`, production password defaults; `bootstrap/app.php`), default `users` / `password_reset_tokens` / `sessions` migration (`0001_01_01_000000_create_users_table.php`), `app/Models/User.php`, and `database/factories/UserFactory.php`.
- **Frontend & Inertia bridge:** Inertia v3.8 (`app/Http/Middleware/HandleInertiaRequests.php`, `config/inertia.php`, `resources/views/app.blade.php`), Vue 3.5 + TypeScript (`strict: true` in `tsconfig.json`), Vite+ (`vite.config.ts` with lint/fmt rules), Tailwind CSS 4 + shadcn-vue (`components.json`, `reka-ui`, `@lucide/vue`, `resources/js/lib/utils.ts`).
- **Typed codegen & i18n:** Laravel Wayfinder (`config/wayfinder.php`, `resources/js/wayfinder/`), Spatie Laravel Data 4.23 + TypeScript Transformer 3.3 (`app/Providers/TypeScriptTransformerServiceProvider.php`, `config/data.php`), `vue-i18n` 11.4.
- **Quality & CI tooling:** Pest 5.3, PHPStan 2.3 + Larastan 3.15 level 7 (`phpstan.neon`), Rector 2.9 + Rector-Laravel 2.7 (`rector.php`), Pint 1.32 (`pint.json`), Laravel Debugbar 4.4, GitHub Actions CI (`.github/workflows/tests.yml`).

### Owns

- **Project baseline & design system:** `CHANGELOG.md` version source, EatWhat brand & semantic CSS tokens (forest green `#166534`, warm orange `#F97316`, warm off-white `#FAFAF5`, designed dark charcoal/green surfaces, bowl-and-leaf mark) and offline-safe bundled fonts (`resources/css/app.css`), Light/Dark/System theme switching (`color-scheme`, `<meta name="theme-color">`, FOUC prevention), `en`/`ar` `vue-i18n` dictionaries with RTL/LTR switching, full shadcn-vue primitive set under `resources/js/components/ui/` + non-production `/ui-showcase` review page, minimal session authentication, responsive App Shell (desktop compact left sidebar: `Overview`, `Pantry`, `Recipes`, `Meal Planner`, `Shopping List` + bottom `Settings`; mobile top bar + 5-destination bottom nav + skip link), Overview dashboard at `/` (authenticated) + guest Welcome, and `/settings`.
- **Domain layer:** PHP backed string enums (`app/Enums/`), UUIDv7 domain/sync migrations and Eloquent models aligned with [plans/README.md](../README.md) §6 (`units`, `unit_conversions`, `ingredients`, `pantry_stocks`, `inventory_transactions`, `recipes`, `recipe_ingredients`, `recipe_steps`, optional `recipe_categories` pending §6.8, `meal_plans`, `meal_plan_entries`, `shopping_lists`, `shopping_list_items`, `client_operations`; `DECIMAL(14,4)` quantities and `DECIMAL(20,10)` conversion factors; **no `pantry_locations` in v1** per §1 & §5.3 unless explicitly approved in §6.8), ownership policies, factories, bilingual seeders, `UnitConverter`, `RecipeScaler`, transactional inventory actions, `EvaluateRecipeAvailability`, versioned JSON recipe import, `GenerateShoppingListFromMealPlan`, and Spatie `Data` DTOs.
- **Offline & PWA layer:** Dexie IndexedDB schema & versioned migrations (`resources/js/offline/`), retry-safe operation queue, server-side `IdempotentOperationService` backed by `client_operations`, per-entity deterministic conflict handlers, Web App Manifest + Workbox app-shell caching (strictly zero private response caching), safe SW update prompt, logout IndexedDB wipe, and storage quota recovery UI.
- **Verification & docs:** `tests/Pest.php` helpers, Pest unit/feature suites, Vitest unit/component/offline suites, Playwright E2E + 10-scenario offline suite, `docs/<feature_name>.md` feature documentation, `docs/local_setup.md`, `docs/deployment_and_operations.md`, and `docs/release_checklist.md`.
