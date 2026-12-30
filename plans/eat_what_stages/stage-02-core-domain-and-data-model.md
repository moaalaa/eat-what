# Stage 2 — Core Domain & Data Model

- **Status:** Pending
- **User Accepted:** No

## Objective

Implement the complete, minimal, offline-compatible EatWhat core data model aligned with [plans/README.md](../README.md) §6: PHP backed string enums, UUIDv7 migrations following `.ai/guidelines/database_conventions.md`, Eloquent models with ownership scopes and translation helpers, authorization policies, factories, bilingual seeders, exact decimal `UnitConverter` and `RecipeScaler` domain services, and generated Spatie `Data` / Wayfinder TypeScript types.

> **Pre-Stage-2 Blocking Gate (`plans/README.md` §6.8 — CONFIRMED in [decisions.md](decisions.md)):** All 8 schema decisions are now locked: (1) single `pantry_stocks` balance per `(user, ingredient, unit)` with optional `low_stock_threshold` and `expires_on` (`Q1`), (2) **include** lightweight `pantry_locations` seeded with `Fridge`, `Freezer`, `Dry Pantry` (`Q2`), (3) **both** `recipe_categories` and `recipe_tags` (`Q3`), (4) multiple recipes per meal slot (`Q14c`), (5) seeded reference units **plus user-created custom units** (`Q4`), (6) shared read-only seeded ingredient catalog (`user_id = null`) + user custom ingredients (`Q5`), (7) private `local`-disk recipe image uploads max 2 MB JPEG/PNG/WebP (`Q11`), and (8) `is_active`/`archived_at` + `deleted_at` soft-delete tombstones restricting hard deletes on history-referenced rows (`Q6`), plus ingredient-specific density conversions `ingredient_unit_conversions` (`Q7`).

## Dependencies

- Stage 1 accepted (`User Accepted: Yes`).
- All Stage 2 decisions (`Q1`–`Q7`, `Q11`, `Q12`) confirmed in [decisions.md](decisions.md).

## Scope & Deliverables

- **PHP Backed String Enums (`app/Enums/`, TitleCase keys, `#[TypeScript]` exportable):**
  - `UnitDimension`, `InventoryTransactionType` (`StockIn`, `Consume`, `Adjustment`, `Waste`), `RecipeDifficulty` (`Easy`, `Medium`, `Hard`), `MealSlot`, `ShoppingListStatus`, `ShoppingItemStatus`, `ShoppingItemSource`.
- **UUIDv7 Migrations (`database/migrations/`, aligned with `plans/README.md` §6 & `decisions.md`):**
  - `units` (nullable `user_id` for custom units), `unit_conversions`, `ingredients` (nullable `user_id` for shared catalog), `ingredient_unit_conversions` (optional density conversions), `pantry_locations`, `pantry_stocks` (single balance per user+ingredient+unit+location, optional `low_stock_threshold` & `expires_on`), `inventory_transactions` (append-only), `recipes` (includes `prep_time_minutes`, `cook_time_minutes`, `source_url`, nullable `difficulty`, nullable `image_path`), `recipe_ingredients`, `recipe_steps`, `recipe_categories` + `recipe_category_recipe`, `recipe_tags` + `recipe_tag_recipe`, `meal_plans`, `meal_plan_entries`, `shopping_lists`, `shopping_list_items`, `client_operations` (`DECIMAL(14,4)` quantities, `DECIMAL(20,10)` conversion factors, `ar`/`en` JSON columns, `is_active` defaults, `deleted_at` tombstones where required).
- **Eloquent Models & Shared Trait (`app/Models/`, `app/Models/Concerns/`):**
  - Models for all 16 tables using `HasUuids` (UUIDv7), `SoftDeletes` where specified, `is_active` boolean casts + `scopeActive()`, enum casts, `decimal` casts (never float math), `version` integer casts, and relationships with explicit return types.
  - Lightweight shared `HasLocalizedAttributes` (or equivalent helper) reading/falling back between `ar` and `en` JSON fields plus matching `LocalizedText` validation rule honoring `EW-05`.
  - User relationships on `App\Models\User`.
  - Update `inventory_transactions` model guard so records are strictly append-only (reject updates/deletes via model events/policy).
- **Authorization Policies (`app/Policies/`):**
  - Ownership policies for `Ingredient` (system catalog `user_id = null` read-only; custom user-owned writable), `PantryLocation`, `PantryItem`, `InventoryTransaction` (view/create only), `RecipeCategory`, `Recipe`, `MealPlan`, `ShoppingList`.
- **Factories & Bilingual Seeders (`database/factories/`, `database/seeders/`):**
  - Factories for all domain models with realistic states (`inactive()`, `archived()`, `system()`, `custom()`, etc.).
  - `UnitSeeder` (metric/imperial mass, volume, count, other units + base conversion factors — both `ar` and `en` names/symbols).
  - `IngredientSeeder` (curated bilingual `ar`/`en` system ingredient catalog + sample ingredient-specific conversions such as flour/rice cups-to-grams).
  - `DemoKitchenSeeder` (demo user pantry locations, pantry stock, transactions, recipes with steps/categories, meal plan, and shopping list for realistic manual testing).
- **Domain Services (`app/Services/` or `app/Actions/`):**
  - `UnitConverter`: converts `decimal` quantities safely via `base_unit_id` / `to_base_factor` or explicit `ingredient_unit_conversions`; throws typed exception / returns incompatible result when no valid conversion exists (never guesses across categories).
  - `RecipeScaler`: scales recipe ingredient quantities from `base_servings` to `target_servings` without mutating the saved `Recipe` or `RecipeIngredient` models, preserving decimal precision and rounding rules.
- **DTOs & Type Generation:**
  - Base Spatie `Data` classes under `app/Data/` and regenerate TypeScript definitions via `npm run types:generate` and `php artisan wayfinder:generate`.
- **Docs:** `docs/core_domain_and_data_model.md` (documenting ER relationships, invariants, offline stable-ID rules, tombstones, and editable-offline field matrix) + `CHANGELOG.md` update.

## Out of Scope

- HTTP CRUD screens, Vue pages, JSON import UI, or shopping list generator workflow (Stages 4–6).
- Dexie/IndexedDB client storage, sync engine, or service worker (Stages 3 & 8).
- Post-v1 entities (households, barcodes, nutrition, AI recipes, substitutions).

## Verification & Pest Tests

- **Pest unit tests** (`tests/Unit/CoreDomainAndDataModelTest.php`): enum values/casting/invalid values, `UnitConverter` (same-unit, base-unit, reverse, ingredient-specific, incompatible category rejection, decimal precision without float drift), `RecipeScaler` (scale up/down, fractional servings, non-mutation), `HasLocalizedAttributes` `ar`/`en` fallback, `inventory_transactions` immutability.
- **Pest feature tests** (`tests/Feature/CoreDomainAndDataModelTest.php`): fresh migrations from empty DB, FK `restrictOnDelete` / `cascadeOnDelete` / `nullOnDelete`, unique constraints (`user_id`+`slug`, `user_id`+`import_external_key`, `recipe_id`+`step_number`, `client_operation_id`), UUIDv7 PK generation, `is_active` defaults and `active()` scopes, soft-delete tombstones, `LocalizedText` validation (missing/malformed `ar`/`en` JSON), ownership policies (cross-user access denied, system catalog immutable), seeders idempotent and complete.
- **Quality gates:** `vendor/bin/pint --dirty --format agent`, `vendor/bin/phpstan analyse`, `vendor/bin/rector process --dry-run`, `npm run check`, `npm run types:check`, and full Pest suite.
- **Docs:** `docs/core_domain_and_data_model.md` (`Version added: v0.2.0` or current `CHANGELOG.md` version).

## Exit Criteria

- `php artisan migrate:fresh --seed` succeeds cleanly on MySQL 8.4+ from an empty database.
- All unit and feature tests pass with zero `$this->` calls and zero regressions.
- Every table uses UUIDv7 (except bigint `users.id`), `ar`/`en` JSON for display text, `is_active` where managed, backed string enums, and decimal quantities.
- User reviews and replies `Accepted` / `Yes`.
