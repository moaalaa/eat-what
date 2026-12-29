# Stage 0 — Codebase Audit & Architecture Freeze

- **Status:** Accepted
- **User Accepted:** Yes

## Objective & Dependencies

Perform a strictly read-only baseline audit reconciling [plans/README.md](../README.md) and [plans/phases/phase-01-foundation.md](../phases/phase-01-foundation.md) through [plans/phases/phase-08-hardening-release.md](../phases/phase-08-hardening-release.md) against the actual EatWhat repository, installed package versions, configuration files, and `.ai/guidelines/*` rules. Freeze the target enum/schema design and surface open architecture decisions (`EW-01`–`EW-12`) before writing any code, migrations, tests, config changes, or feature docs.

**Dependencies:** None (initial read-only audit stage). No external or unbuilt module dependencies exist for EatWhat v1.

## Existing Implementation Status (Critical Findings)

### Already Scaffolded (~70% of Phase 01)

- **Backend & PHP stack:** `laravel/framework` `v13.45.0` on PHP `^8.4`, `inertiajs/inertia-laravel` `v3.8.0`, `laravel/wayfinder` `dev-next`, `spatie/laravel-data` `4.23.1`, `spatie/laravel-typescript-transformer` `3.3.0`.
- **Frontend & UI stack:** `@inertiajs/vue3` `^3.0.0`, `@inertiajs/vite` `^3.0.0`, `vue` `^3.5.13`, `typescript` `^5.2.2` (`"strict": true` in `tsconfig.json`), `vite-plus` `1.4.0` (`npm:@voidzero-dev/vite-plus-core@1.4.0`), `tailwindcss` `^4.1.1`, `@tailwindcss/vite` `^4.1.11`, `reka-ui` `^2.12.0`, `@lucide/vue` `^1.87.0`, `vue-i18n` `^11.4.23`, `@laravel/vite-plugin-wayfinder` `^0.1.3`.
- **Quality & CI tooling:** `pestphp/pest` `v5.3.7` (+ `pest-plugin-laravel`), `phpstan/phpstan` `2.3.7` + `larastan/larastan` `v3.15.0` at **level 7** (`phpstan.neon`), `rector/rector` `2.9.2` + `driftingly/rector-laravel` `2.7.3` (`rector.php`), `laravel/pint` `v1.32.3` (`pint.json`), `barryvdh/laravel-debugbar` `v4.4.5`, and GitHub Actions workflow `.github/workflows/tests.yml` running `composer setup` and `composer ci:check`.
- **Production defaults already configured:** `app/Providers/AppServiceProvider.php` already sets `Date::use(CarbonImmutable::class)`, `DB::prohibitDestructiveCommands(app()->isProduction())`, and production password rules (`Password::min(12)->mixedCase()->letters()->numbers()->symbols()->uncompromised()`).

### Missing Packages & Capabilities

- **Frontend test runners NOT installed:** `vitest`, `@vue/test-utils`, `happy-dom`, and `@playwright/test` are absent from `package.json`.
- **Offline / PWA packages NOT installed:** `dexie`, `vite-plugin-pwa`, `workbox-window` (and `workbox-build` fallback) are absent from `package.json`. Compatibility of `vite-plugin-pwa` with `vite-plus 1.4.0` is unverified and must be tested in Stage 8.
- **UI component library empty:** `resources/js/components/ui/` has zero installed shadcn-vue components.
- **Authentication not implemented:** Only default `users` / `password_reset_tokens` / `sessions` migration and `App\Models\User` exist; `routes/web.php` only contains `Route::inertia('/', 'Welcome')->name('home')`.
- **Docs & version source missing:** `docs/` directory is empty (`0` files). No version source (`CHANGELOG.md`, `composer.json` `version`, or `config('app.version')`) exists.
- **No domain layer:** Zero enums (`app/Enums/`), zero domain migrations/models/policies/actions/seeders, and zero offline client modules exist.

### Concrete Discrepancies & Cleanup Items Discovered

- **Broken links in root `README.md`:** Links point to `docs/phases/phase-01-foundation.md`–`phase-08` and `docs/README.md`, which do not exist (actual path is `plans/phases/` and `plans/README.md`).
- **Leftover MixWallet CSS in `resources/css/app.css`:** Contains `MixWallet design tokens (v0.2, starting point, not final)` and `Financial semantics` comments, a duplicated `@layer base` block (lines 221–228), and an external Google Fonts `@import url('https://fonts.googleapis.com/css2?family=Inter...')` while `vite.config.ts` already bundles Bunny `Instrument Sans`.
- **`pint.json` vs `AGENTS.md` conflict:** `pint.json` sets `"control_structure_braces": false`, conflicting with `AGENTS.md` PHP rules ("Always use curly braces for control structures, even for single-line bodies").
- **i18n / RTL incomplete:** `components.json` has `"rtl": false` and `resources/js/app.ts` initializes `createI18n({})` empty, while `.ai/guidelines/database_conventions.md` mandates `ar` + `en` multilingual content.
- **Database driver mismatch:** `.env.example`, `config/database.php`, and `phpunit.xml` default to `sqlite` (and `tests` uses `:memory:`), while root `README.md` and `phase-01-foundation.md` target **MySQL 8.4+**.
- **Pest convention gaps:** `tests/Pest.php` does not define shared auth helpers (`signIn()`, etc.), and `tests/Feature/ExampleTest.php` still uses `$this->get(route('home'))` instead of imported `Pest\Laravel\get()`.
- **Duplicate/stale frontend artifacts:** `resources/js/lib/new-york-v4/lib/utils.ts` duplicates `resources/js/lib/utils.ts`; `resources/js/actions/` and `resources/js/routes/` exist alongside `resources/js/wayfinder/`.
- **Filament guideline mismatch:** `.ai/guidelines/filament_general_components.md` is embedded in `AGENTS.md`, but Filament is **not** installed; EatWhat uses Inertia v3 + Vue 3 + shadcn-vue exclusively.
- **Sandbox CLI environment note:** In this read-only audit session, `php`, `node`, and `npm` were not on the sandbox `PATH` (installed under user-scoped Herd/tooling paths). Actual runtime baseline verification of `composer ci:check` (`rector:check`, `lint:check`, `types:check`, `vp check`, `vue-tsc`, Pest) is scheduled for Stage 1.

## Verified Reusable Platform, Service & Tooling Assets

| Asset Path | Verified Contract / Role |
|---|---|
| `app/Providers/AppServiceProvider.php` | `CarbonImmutable` dates, `DB::prohibitDestructiveCommands` in prod, strict prod `Password::defaults()` |
| `app/Providers/TypeScriptTransformerServiceProvider.php` | Transforms attributed classes and enums in `app/` into `resources/js/generated/generated.d.ts` via `PrettierFormatter` + `LaravelDataTypeScriptTransformerExtension` |
| `app/Http/Middleware/HandleInertiaRequests.php` | Root view `app`, shares `name` and `auth.user` |
| `app/Models/User.php` | `Authenticatable` with `#[Fillable(['name', 'email', 'password'])]`, `#[Hidden(['password', 'remember_token'])]`, `email_verified_at` datetime cast, `password` hashed cast |
| `database/factories/UserFactory.php` | Default + `unverified()` state factory for `User` |
| `database/migrations/0001_01_01_000000_create_users_table.php` | `users` (bigint `id`), `password_reset_tokens`, and `sessions` tables |
| `bootstrap/app.php` | Registers `web` routes, `console` commands, `/up` health check, `HandleInertiaRequests`, `AddLinkHeadersForPreloadedAssets`, JSON exception rendering for `api/*` or `expectsJson()` |
| `config/app.php` | Standard Laravel config (`locale` defaults `en`, `timezone` `UTC`) |
| `config/database.php` | Connections configured for `sqlite`, `mysql` (strict `true`, `utf8mb4`), `mariadb`, `pgsql`, `sqlsrv` |
| `config/data.php` | Spatie Laravel Data config (`wrap: null`, `DATE_ATOM`, `OnlyRequests` validation strategy, structure caching in `app/Data`) |
| `config/inertia.php` | SSR enabled pointing to `http://127.0.0.1:13714`, pages in `resources/js/pages`, `ensure_pages_exist: true` |
| `config/wayfinder.php` | Generates route actions, named routes, form variants, models, Inertia shared data/components, enums/enum methods; ignores `boost.*`, `nova.*` |
| `resources/views/app.blade.php` | HTML root with locale, dark class, favicons, `@fonts`, `@vite`, `<x-inertia::head>`, `<x-inertia::app>` |
| `resources/js/app.ts` | Inertia v3 `createInertiaApp`, `vue-i18n` stub, global `vFocus` directive |
| `resources/js/lib/utils.ts` | `cn(...inputs: ClassValue[])` combining `clsx` and `tailwind-merge` |
| `resources/js/types/{auth,global.d,index,vue-shims.d}.ts` | `User`/`Auth` types, `InertiaConfig.sharedPageProps`, `vFocus` global directive typing, `.vue` module shim |
| `phpstan.neon` | Larastan + Carbon extensions, level 7 across `app/`, `bootstrap/app.php`, `config/`, `database/`, `routes/` |
| `rector.php` | PHP 8.4 + Laravel 13 sets (`LARAVEL_CODE_QUALITY`, `LARAVEL_COLLECTION`, `LARAVEL_TYPE_DECLARATIONS`, `LARAVEL_TESTING`, etc.) + targeted rules |
| `pint.json` | Laravel preset with `simplified_null_return`, `concat_space: one`, `align_single_space_minimal`, `use_arrow_functions`, `control_structure_braces: false` (conflict noted in `EW-10`) |
| `phpunit.xml` | `Unit` and `Feature` suites using SQLite `:memory:`, array cache/session/mail, sync queue |
| `vite.config.ts` | `vite-plus` config with `laravel`, `inertia`, `tailwindcss`, `vue`, `wayfinder`, Bunny `Instrument Sans`, `lint` (`denyWarnings`, `typeAware`), `fmt` (Tailwind sorting) |
| `tsconfig.json` | `strict: true`, `@/*` -> `./resources/js/*`, `noEmit: true` |
| `components.json` | shadcn-vue `new-york` style, `olive` baseColor, `cssVariables: true`, `lucide` icons, `rtl: false` (reconcile in Stage 1) |
| `.github/workflows/tests.yml` | Runs `composer setup` and `composer ci:check` on PHP 8.4 / Node 22 for `push` to `main` and PRs |

## Spec-to-Code Inventory Mapping

| Phase Spec | Core Capabilities | Current Repo State | Reusable Assets | Stage Mapping | Gaps / Discrepancies |
|---|---|---|---|---|---|
| Phase 01 — Foundation | Laravel 13, Vue 3, Inertia v3, TS, Tailwind 4, shadcn-vue, PHPStan, Rector, Vitest, Playwright, CI, auth skeleton, setup docs | ~70% scaffolded | `composer.json`, `vite.config.ts`, `phpstan.neon`, `rector.php`, `pint.json`, `.github/workflows/tests.yml`, `AppServiceProvider` | Stage 1 | Missing Vitest/Playwright, UI components, auth, `CHANGELOG.md`, `docs/local_setup.md`; MixWallet CSS & duplicate `@layer base`; broken `README.md` links; `pint.json` brace rule; SQLite vs MySQL default; empty `vue-i18n` & `rtl: false`; stale `new-york-v4` & `actions/`/`routes/` |
| Phase 02 — Core Domain | Enums, migrations, UUIDs, decimal quantities, `ar`/`en` JSON, `is_active`, models, casts, policies, factories, seeders, invariants | 0% (only `User`) | `User`, `UserFactory`, `TypeScriptTransformerServiceProvider`, `config/data.php` | Stage 2 | All 6 enums, 16 UUIDv7 tables, models, policies, factories, seeders, `UnitConverter`, `RecipeScaler`, and DTOs missing |
| Phase 03 — Pantry & Inventory | Ingredient search/CRUD, locations, stock list, auditable transactions, low/empty/expiring states, offline reads & queued mutations | 0% | Domain model (Stage 2), Dexie queue (Stage 3) | Stages 3 & 4 | Dexie, `client_operations` idempotency service, online/sync indicator, pantry screens, and offline mutation queue missing |
| Phase 04 — Recipes & Import | Recipes CRUD/archive, ingredients, ordered steps, categories, pantry availability, optional images, versioned JSON import + idempotency, offline read cache | 0% | `UnitConverter` & `RecipeScaler` (Stage 2), Dexie cache (Stage 3) | Stage 5 | Entire module missing; image support gated by `EW-06`; unknown-ingredient import policy gated by `EW-08` |
| Phase 05 — Meal Planning & Shopping | Meal plans, day/slot entries, independent planned servings, shopping generation, unit-safe merging, optional stock deduction, manual items, offline check-off | 0% | `UnitConverter` / `RecipeScaler` (Stage 2), Pantry transactions (Stage 4), Dexie queue (Stage 3) | Stage 6 | Entire module missing; purchased-state merge and explicit stock-in confirmation needed |
| Phase 06 — Cooking Mode | Distraction-free view, step stepper, live serving scaling, persistent multi-timers, touch controls, offline end-to-end cooking | 0% | Recipes + ingredients (Stage 5), Dexie cache (Stage 3) | Stage 7 | Entire module missing; wall-clock `endsAt` multi-timer store & explicit `cook_deduction` action needed |
| Phase 07 — PWA & Offline | Web app manifest, icons, Workbox app-shell caching, Dexie migrations, retry/backoff sync, deterministic conflicts, SW update prompt, logout wipe, quota recovery, 10 offline E2E scenarios | 0% | Incremental offline slices from Stages 3–7 | Stage 8 | `vite-plugin-pwa`/`workbox-build` + `vite-plus 1.4.0` compatibility unverified (`EW-04`); Playwright offline suite missing |
| Phase 08 — Hardening & Release | Security/auth/policy audit, `no-store` private cache headers, rate limits, upload audit, DB index/N+1 audit, a11y/RTL/responsive audit, MySQL backup/restore, deploy docs, release checklist | 0% | Laravel Debugbar, Pest, PHPStan, Rector, Vitest, Playwright | Stage 9 | Entire verification & operations runbook missing |

## Exact Implementation Gap List

- **Stage 1 (`stage-01-foundation-auth-and-tooling.md`):** `CHANGELOG.md`, root `README.md` link fix, `pint.json` brace fix (`EW-10`), duplicate `new-york-v4` & stale `resources/js/{actions,routes}/` cleanup (`EW-12`), EatWhat CSS tokens + offline fonts (`EW-11`), `vue-i18n` `en`/`ar` + RTL toggle, core shadcn-vue components, minimal session auth (`EW-03`), `AppLayout.vue` + Dashboard, `tests/Pest.php` helpers & `ExampleTest.php` refactor, Vitest + Playwright setup & smoke tests, MySQL 8.4+ setup doc + CI workflow update (`EW-02`), `docs/foundation_and_authentication.md`.
- **Stage 2 (`stage-02-core-domain-and-data-model.md`):** 6 PHP backed string enums, 16 UUIDv7 migrations, Eloquent models + traits + scopes + casts, ownership policies, factories, bilingual seeders, `UnitConverter` & `RecipeScaler`, Spatie `Data` DTOs + Wayfinder/TS regen, Pest unit/feature tests, `docs/core_domain_and_data_model.md`.
- **Stage 3 (`stage-03-offline-data-foundation.md`):** `dexie` installation, user-scoped typed IndexedDB schema, operation queue (`clientOperationId`, retries/backoff, states), `useOnlineStatus` & `useSyncEngine`, server `IdempotentOperationService` (`client_operations`), logout IndexedDB wipe hook, honest online/offline & pending-sync UI indicator, Vitest + Pest tests, `docs/offline_data_foundation.md`.
- **Stage 4 (`stage-04-pantry-and-inventory.md`):** Ingredient search & custom CRUD (+ optional unit conversions), `pantry_locations` CRUD (`EW-07`), transactional inventory actions (`Add`, `Consume`, `Adjust`, `Remove`, `Transfer`) with immutable `inventory_transactions`, responsive Vue/Inertia screens, Dexie pantry cache + offline read/mutation queue, Pest + Vitest tests, `docs/pantry_and_inventory.md`.
- **Stage 5 (`stage-05-recipes-and-json-import.md`):** Recipes CRUD + archive/unarchive, ordered steps + ingredients + categories, non-mutating `EvaluateRecipeAvailability`, optional private image upload (`EW-06`), versioned Quick JSON Import (`schema_version: "1.0"`, validate-all-before-write, `EW-08` matching, checksum idempotency, structured report), Dexie recipe read cache, Pest + Vitest tests, `docs/recipes_and_json_import.md`.
- **Stage 6 (`stage-06-meal-planning-and-shopping.md`):** Meal plans CRUD, day/`MealSlot` entries with independent `planned_servings`, `GenerateShoppingListFromMealPlan` (scaling, compatible-unit merging, incompatible separation, optional non-mutating deduction, `source_hash` idempotency preserving `is_purchased`), manual items, check-off, explicit "Add purchased items to Pantry" confirmation, Vue/Inertia screens, Dexie cache + offline check-off/add merge, Pest + Vitest tests, `docs/meal_planning_and_shopping.md`.
- **Stage 7 (`stage-07-cooking-mode.md`):** Distraction-free `Recipes/Cook.vue` (48px touch targets, Wake Lock, RTL/LTR), step-by-step navigation + scaled ingredients drawer, non-mutating live scaler, persistent wall-clock `endsAt` multi-timer store, optional explicit `cook_deduction` action, auto/manual offline caching + uncached offline guard, Vitest + Pest tests, `docs/cooking_mode.md`.
- **Stage 8 (`stage-08-pwa-and-offline-sync.md`):** Web App Manifest + icons + install UX, Workbox / `vite-plugin-pwa` (or `workbox-build` fallback per `EW-04`) app-shell/static precaching only, Dexie migrations, full sync engine with exponential backoff, per-entity deterministic conflicts (no global LWW), safe SW update prompt, logout/account-switch wipe verification, storage quota/eviction recovery UI, Playwright 10-scenario offline E2E suite, `docs/pwa_and_offline_sync.md`.
- **Stage 9 (`stage-09-hardening-and-release.md`):** Security/auth/policy audit, `Cache-Control: no-store, private` verification, rate limits, upload review (`EW-06`), DB index & N+1 audit (Debugbar), WCAG AA + RTL + responsive + `.ai/ui-design.md` honest state audit, MySQL backup/restore runbook, HTTPS/production deployment guide, release checklist & honest offline limitations, full green CI + clean install/migration verification, `CHANGELOG.md` `v1.0.0`.

## Proposed Enum & Schema Freeze

All schemas follow [plans/README.md](../README.md) §6 and `.ai/guidelines/database_conventions.md`: UUIDv7 PKs (`uuid('id')->primary()`) on EatWhat domain/sync tables (keeping bigint `users.id` per `EW-09`), `ar`/`en` JSON columns for all user-facing display text (`users.name` and technical symbols/codes exempted), `is_active` boolean default `true` on primary/managed entities, PHP backed string enums with TitleCase keys and string DB columns (never DB-native `ENUM`), `DECIMAL(14,4)` quantities, `DECIMAL(20,10)` conversion factors, soft-delete tombstones (`deleted_at`) where restore/archive semantics require it, and zero references to post-v1 features (including **no `pantry_locations` in v1** per §1 & §5.3 unless explicitly approved in §6.8).

### Proposed PHP Backed String Enums (`app/Enums/`)

1. **`UnitDimension`**: `Mass = 'mass'`, `Volume = 'volume'`, `Count = 'count'`, `Length = 'length'`, `Other = 'other'`
2. **`InventoryTransactionType`**: `StockIn = 'stock_in'`, `Consume = 'consume'`, `Adjustment = 'adjustment'`, `Waste = 'waste'`
3. **`MealSlot`**: `Breakfast = 'breakfast'`, `Lunch = 'lunch'`, `Dinner = 'dinner'`, `Snack = 'snack'`
4. **`ShoppingListStatus`**: `Active = 'active'`, `Completed = 'completed'`, `Archived = 'archived'`
5. **`ShoppingItemStatus`**: `Needed = 'needed'`, `Purchased = 'purchased'`
6. **`ShoppingItemSource`**: `Manual = 'manual'`, `MealPlan = 'meal_plan'`

### Proposed Domain & Sync Tables (Aligned with `plans/README.md` §6)

1. **`units`** — `id` uuid PK, `name` json (`ar`/`en`), `symbol` string, `dimension` string (`UnitDimension`), `precision` unsignedTinyInteger, `is_active` boolean default `true`, timestamps.
2. **`unit_conversions`** — `id` uuid PK, `from_unit_id` uuid FK -> `units`, `to_unit_id` uuid FK -> `units`, `factor` `decimal(20,10)`, `is_active` boolean default `true`, timestamps; unique(`from_unit_id`, `to_unit_id`). Compatible dimensions only (no volume-to-mass density inference in v1).
3. **`ingredients`** — `id` uuid PK, `user_id` nullable foreignId -> `users` (if shared catalog confirmed in §6.8; otherwise owner-scoped), `name` json (`ar`/`en`), `description` json nullable, `default_unit_id` nullable uuid FK -> `units`, `is_active` boolean default `true`, timestamps, optional softDeletes.
4. **`pantry_stocks`** — `id` uuid PK, `user_id` foreignId -> `users` (`cascadeOnDelete`), `ingredient_id` uuid FK -> `ingredients` (`restrictOnDelete`), `unit_id` uuid FK -> `units` (`restrictOnDelete`), `quantity` `decimal(14,4)` default `0` (non-negative), optional `expires_on` date (only if confirmed in §6.8), `version` unsignedInteger default `1`, `is_active` boolean default `true`, timestamps; unique(`user_id`, `ingredient_id`, `unit_id`) (unless expiry batches confirmed in §6.8).
5. **`inventory_transactions`** (append-only immutable ledger) — `id` uuid PK, `user_id` foreignId -> `users` (`cascadeOnDelete`), `pantry_stock_id` uuid FK -> `pantry_stocks` (`restrictOnDelete`), `type` string (`InventoryTransactionType`), `quantity_delta` `decimal(14,4)` signed, `unit_id` uuid FK -> `units`, `reason` json nullable, `source_type` string nullable, `source_id` uuid nullable, `client_operation_id` uuid unique per owner, `created_at`/`updated_at`.
6. **`recipes`** — `id` uuid PK, `user_id` foreignId -> `users` (`cascadeOnDelete`), `name` json (`ar`/`en`), `description` json nullable, `base_servings` unsignedInteger, `prep_time_minutes` unsignedInteger nullable, `cook_time_minutes` unsignedInteger nullable, `image_path` string nullable (only if enabled in §6.8 / `EW-06`), `import_external_key` string nullable, `import_checksum` string(64) nullable, `version` unsignedInteger default `1`, `is_active` boolean default `true`, `archived_at` timestamp nullable, timestamps, optional softDeletes.
7. **`recipe_ingredients`** — `id` uuid PK, `recipe_id` uuid FK -> `recipes` (`cascadeOnDelete`), `ingredient_id` uuid FK -> `ingredients` (`restrictOnDelete`), `quantity` `decimal(14,4)`, `unit_id` uuid FK -> `units` (`restrictOnDelete`), `sort_order` unsignedInteger default `0`, `note` json nullable, timestamps.
8. **`recipe_steps`** — `id` uuid PK, `recipe_id` uuid FK -> `recipes` (`cascadeOnDelete`), `instruction` json (`ar`/`en`), `sort_order` unsignedInteger, `duration_seconds` unsignedInteger nullable, timestamps.
9. **`recipe_categories` + `recipe_category`** (pending taxonomy choice in §6.8: categories vs tags vs both).
10. **`meal_plans`** — `id` uuid PK, `user_id` foreignId -> `users` (`cascadeOnDelete`), `starts_on` date, `ends_on` date, `is_active` boolean default `true`, timestamps.
11. **`meal_plan_entries`** — `id` uuid PK, `meal_plan_id` uuid FK -> `meal_plans` (`cascadeOnDelete`), `recipe_id` uuid FK -> `recipes` (`restrictOnDelete`), `planned_for` date, `meal_slot` string (`MealSlot`), `servings` unsignedInteger, `note` json nullable, `client_operation_id` uuid nullable unique per owner, timestamps.
12. **`shopping_lists`** — `id` uuid PK, `user_id` foreignId -> `users` (`cascadeOnDelete`), `name` json (`ar`/`en`) nullable, `status` string (`ShoppingListStatus`, default `active`), `is_active` boolean default `true`, timestamps.
13. **`shopping_list_items`** — `id` uuid PK, `shopping_list_id` uuid FK -> `shopping_lists` (`cascadeOnDelete`), `ingredient_id` nullable uuid FK -> `ingredients` (`restrictOnDelete`), `name` json (`ar`/`en`), `quantity` `decimal(14,4)` nullable, `unit_id` nullable uuid FK -> `units` (`restrictOnDelete`), `status` string (`ShoppingItemStatus`, default `needed`), `source` string (`ShoppingItemSource`), `source_key` string nullable, `sort_order` unsignedInteger default `0`, `client_operation_id` uuid nullable unique per owner, `version` unsignedInteger default `1`, timestamps.
14. **`client_operations`** — `id` uuid PK (= `client_operation_id`), `user_id` foreignId -> `users` (`cascadeOnDelete`), `entity_type` string, `entity_id` uuid nullable, `operation_type` string, `payload_hash` string(64), `result_snapshot` json nullable, `processed_at` timestamp, `created_at` timestamp.

### Pre-Stage-2 Gate (`plans/README.md` §6.8 Schema Decisions)

Per §6.8 (*"Do not block unrelated foundation work"*), Stage 1 proceeds unblocked, and these decisions must be confirmed **before** Stage 2 migrations are written:
- Single `pantry_stocks` balance per ingredient+unit vs expiry batches.
- Pantry locations required in v1 (currently **deferred** per §1 & §5.3).
- Recipe categories, tags, or both.
- Multiple recipes allowed per meal slot or one per slot.
- Custom user units vs seeded reference units only.
- Private per-user ingredients/recipes vs shared global catalog records.
- Local recipe image uploads in v1 (`EW-06`).
- Exact archive/delete policy and owner-scoped unique constraints.

## Open Decisions (`EW-01` – `EW-12`)

| ID | Topic | Finding / Question | Recommendation | Confirmed? |
|---|---|---|---|---|
| `EW-01` | Version Source & Initial Version | No `CHANGELOG.md`, `composer.json` `version`, or `config('app.version')` exists for `.ai/guidelines/feature_docs.md`. | Create `CHANGELOG.md` in Stage 1 starting at `v0.1.0` (increment per stage/milestone, tagging `v1.0.0` at Stage 9). | Yes |
| `EW-02` | Local / CI Database Driver | `.env.example`, `config/database.php`, and `phpunit.xml` default to `sqlite`, while `README.md` and `phase-01` target MySQL 8.4+. | Target MySQL 8.4+ for local/prod and add a MySQL 8.4 service job in CI; keep SQLite `:memory:` optional only for ultra-fast local iteration (never as sole CI check). | Yes |
| `EW-03` | Authentication Scope | Zero auth routes or screens exist; `phase-01` forbids heavy customization beyond the skeleton minimum. | Implement minimal built-in Laravel session auth (login, register, logout, password reset) with Inertia/Vue pages; defer Fortify, 2FA, social login, and email verification enforcement unless requested. | Yes |
| `EW-04` | PWA Packaging with `vite-plus 1.4.0` | `vite-plus` wraps Vite; `vite-plugin-pwa` compatibility is not yet verified. | Install `dexie` in Stage 3. In Stage 8 test `vite-plugin-pwa` against `vite-plus 1.4.0`; if incompatible, fall back directly to `workbox-build` (`injectManifest`) + `workbox-window`. | Yes |
| `EW-05` | Multilingual (`ar`/`en`) UX | `.ai/guidelines/database_conventions.md` mandates `ar`/`en` JSON for display text, yet personal recipes/items are often entered in one language. | Always store `{"ar": ..., "en": ...}` JSON. Require the active locale and make the secondary locale optional with display fallback; seed full `ar`+`en` system catalog and ship complete `ar`/`en` UI chrome with RTL toggle. | Yes |
| `EW-06` | Recipe Images in v1 | `phase-04` allows images only with a clear storage/size strategy; `phase-08` lists image upload security if enabled. | Defer recipe image uploads to post-v1 (keep nullable `image_path` column optional or omitted until enabled). If enabled in v1, store on private `local` disk with authorized streaming, max 2 MB, JPEG/PNG/WebP MIME validation. | Yes |
| `EW-07` | Multiple Pantry Locations Scope | `plans/README.md` §1 & §5.3 explicitly exclude complex pantry locations from v1. | **Deferred out of v1** unless explicitly requested in the Pre-Stage-2 §6.8 gate. | Yes |
| `EW-08` | Ingredient Catalog & JSON Import Unknowns | `phase-04` forbids silently creating near-duplicate ingredients during JSON import. | Seed a shared read-only system catalog (`user_id = null`) plus user-owned custom ingredients. Default JSON import to matching by `slug`/exact normalized name and rejecting unknown ingredients unless `create_missing_ingredients: true` is explicitly passed. | Yes |
| `EW-09` | `users.id` Primary Key Type | Existing `0001_01_01_000000_create_users_table.php` uses bigint `id` (`sessions.user_id` indexes it). | Keep bigint `users.id` (users are never created offline) and use UUIDv7 PKs on all 16 EatWhat domain/sync tables. | Yes |
| `EW-10` | `pint.json` vs `AGENTS.md` Brace Rule | `pint.json` sets `"control_structure_braces": false`, contradicting `AGENTS.md` ("Always use curly braces for control structures, even for single-line bodies"). | Set `"control_structure_braces": true` in `pint.json` during Stage 1 so automated formatting enforces `AGENTS.md`. | Yes |
| `EW-11` | Design Tokens & Font Strategy | `resources/css/app.css` contains leftover MixWallet tokens, a duplicate `@layer base` block, and an external Google Fonts `@import` that breaks offline. | Replace MixWallet tokens/comments with approved EatWhat tokens from `plans/README.md` §3.1 (forest green `#166534`, warm orange `#F97316`, warm off-white `#FAFAF5`, designed dark charcoal/green surfaces, bowl-and-leaf mark, Light/Dark/System), remove duplicate `@layer base`, and remove the external Google Fonts `@import` so fonts load offline from bundled Bunny fonts. | Yes |
| `EW-12` | TypeScript Generation Pipeline | Both Wayfinder (`resources/js/wayfinder/`) and Spatie TS Transformer (`resources/js/generated/generated.d.ts`) are installed; stale `resources/js/actions/` and `resources/js/routes/` also exist. | Standardize on Wayfinder for routes/actions/Inertia props and Spatie TS Transformer for DTOs/enums; remove unused `resources/js/actions/` and `resources/js/routes/` in Stage 1 after verifying zero imports. | Yes |

## Out of Scope

- **During Stage 0 (Iron Rule 3):** Zero migrations, PHP code, tests, config edits, `package.json` / `composer.json` changes, root `README.md` edits, or `docs/` edits.
- **Post-v1 (excluded from EatWhat v1 Phase A):** Multi-user household collaboration, barcode scanning and external product catalogs, nutrition/medical recommendations, AI-generated recipes, complex ingredient substitutions, native mobile applications, real-time collaboration, and push notifications.

## Verification & Exit Criteria

- [x] Listed and read `plans/README.md` and all 8 phase files (`plans/phases/phase-01..08.md`).
- [x] Audited `composer.json`, `composer.lock`, `package.json`, `vite.config.ts`, `tsconfig.json`, `components.json`, `phpstan.neon`, `rector.php`, `pint.json`, `phpunit.xml`, and `.github/workflows/tests.yml`.
- [x] Audited `app/`, `bootstrap/app.php`, `config/`, `database/`, `routes/`, `resources/`, `tests/`, and `docs/`.
- [x] Verified `.ai/guidelines/database_conventions.md`, `.ai/guidelines/feature_docs.md`, and `.ai/guidelines/ui-design.md` against the planned schema and tooling.
- [x] Produced complete Spec-to-Code mapping, Stage 1–9 gap list, 6-enum + 16-table schema freeze, and Open Decisions `EW-01`–`EW-12`.
- [x] Verified zero non-`plans/` files were created or modified during Stage 0.
- [x] User confirms/accepts Stage 0 and open decisions `EW-01`–`EW-12`.
