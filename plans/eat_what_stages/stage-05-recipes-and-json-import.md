# Stage 5 — Recipes & JSON Import

- **Status:** Pending
- **User Accepted:** No

## Objective

Enable users to create, edit, organize, search, archive, and view recipes with exact base servings, ingredients, and ordered steps, display non-mutating pantry ingredient availability, optionally support secure private recipe images (if confirmed in `EW-06`), import recipes safely via a validated and versioned Quick JSON Import contract with full idempotency, and cache viewed/saved recipes in Dexie for offline browsing.

## Dependencies

- Stage 4 accepted (`User Accepted: Yes`).
- `UnitConverter`, `RecipeScaler`, models, and policies from Stage 2 available.
- Pantry stock data and actions from Stage 4 available.
- Open decisions `EW-06` (recipe images) and `EW-08` (JSON import unknown-ingredient policy) confirmed.

## Scope & Deliverables

- **Recipes CRUD, categories & archive:**
  - Full CRUD for `recipes`, `recipe_ingredients` (sortable), `recipe_steps` (ordered `step_number`, optional `timer_seconds`), and `recipe_categories`.
  - Archive / unarchive (`archived_at`) and `is_active` toggle with clear active vs archived filtering.
  - Search by `ar`/`en` title/description, category, difficulty, prep/cook time, and pantry readiness filter.
  - Ownership policy enforcement on every read/write/archive/delete route.
  - Optimistic concurrency `version` check on recipe edits so stale offline/tab updates never silently overwrite newer server revisions.
- **Non-mutating pantry availability (`app/Actions/Recipes/EvaluateRecipeAvailability.php`):**
  - Compares each required `recipe_ingredient` (scaled to requested preview servings via `RecipeScaler`) against active `pantry_items` stock using `UnitConverter`.
  - Classifies each line as `available`, `partial`, `missing`, or `incompatible_unit` (never guessing conversions and never mutating recipes or stock).
- **Private recipe images (`Q11` — ENABLED in v1):**
  - Store uploads on private `local` disk (never public webroot), max 2 MB, JPEG/PNG/WebP MIME + magic-byte validation, unique UUID filenames, cleanup on replace/delete, served through an authorized controller route with `Cache-Control: private, max-age=3600` (never cross-user accessible).
- **Confirmed recipe metadata & taxonomy (`Q3`, `Q12`):** Include both `recipe_categories` and `recipe_tags`, `prep_time_minutes`, `cook_time_minutes`, optional `source_url`, and optional `difficulty` (`easy`/`medium`/`hard`).
- **Versioned Quick JSON Import (`app/Actions/Recipes/ImportRecipesFromJson.php`, `Q13a`, `Q13b`):**
  - Documented `schema_version: "1.0"` JSON contract with a downloadable example template inside the UI and `docs/recipes_and_json_import.md`.
  - Strict two-phase execution: treat all imported content as untrusted input, validate the entire payload (structure, `schema_version`, localized `ar`/`en` strings, servings, unit codes, positive decimal quantities, ordered steps, safe `http`/`https` `source_url` validation) **before** writing a single record.
  - **Automatically create** missing ingredients during import (`Q13a`), normalized carefully to avoid accidental duplicates.
  - Run through the exact same domain rules as manual recipe creation inside a DB transaction (zero partial unintended writes on validation error).
  - Explicit idempotency via `import_external_key` + SHA-256 `import_checksum`: skip unchanged checksums automatically; **require explicit overwrite confirmation** when an existing `import_external_key` has a changed checksum (`Q13b`). Return structured summary counting `created`, `updated`, `skipped`, and `rejected` with row/field-level error paths.
- **Vue/Inertia screens (`resources/js/pages/Recipes/`):**
  - `Recipes/Index.vue`, `Recipes/Show.vue` (with availability indicators, serving preview scaler, "Save for offline" action, and "Start Cooking" entry point reserved for Stage 7), `Recipes/Form.vue` (create/edit with drag/reorderable steps and ingredients), `Recipes/Import.vue` (paste/upload JSON, downloadable template, preview validation errors, structured result summary; clearly marked **online-only** when offline).
- **Offline slice (Dexie read cache):**
  - Cache viewed or explicitly saved recipes (including ingredients, steps, categories, units) in Dexie for offline browsing.
  - Clearly label cached vs uncached recipes when offline; do **not** claim JSON import works offline.
- **Docs:** `docs/recipes_and_json_import.md` (including complete `schema_version: "1.0"` JSON spec) + `CHANGELOG.md` update.

## Out of Scope

- Meal planning and shopping lists (Stage 6).
- Dedicated distraction-free cooking mode and timers (Stage 7).
- Full PWA manifest/service worker and offline recipe edit conflict resolution UI (Stage 8).
- AI-generated recipes, URL scraping, nutrition facts, or complex substitutions.

## Verification & Pest Tests

- **Pest feature & unit tests** (`tests/Feature/RecipesAndJsonImportTest.php`, `tests/Unit/EvaluateRecipeAvailabilityTest.php`): CRUD + reorder steps/ingredients + archive/unarchive, cross-user access denied, availability statuses (`available`, `partial`, `missing`, `incompatible_unit`) without mutating saved recipe or pantry stock, version conflict detection (409), optional image validation/authorization tests (if `EW-06` enabled), JSON import valid payload (`created`), repeated identical payload (`skipped`, zero duplicates), updated checksum (`updated`), invalid `schema_version` / malformed fields / unsafe URL (`rejected`, zero partial writes), unknown ingredient rejection vs explicit opt-in (`EW-08`), field-level error payload shape.
- **Vitest tests:** recipe list filtering over Dexie cache offline, serving preview scaler does not mutate recipe state, JSON import view shows online-only guard when offline.
- **Quality gates:** `vendor/bin/pint --dirty --format agent`, `vendor/bin/phpstan analyse`, `vendor/bin/rector process --dry-run`, `npm run check`, `npm run types:check`, and full Pest + Vitest runs.
- **Docs:** `docs/recipes_and_json_import.md`.

## Exit Criteria

- Recipes can be created, edited, searched, archived, and viewed with non-mutating pantry availability.
- Valid JSON imports succeed, invalid payloads produce actionable field-level errors with zero partial writes, and repeated imports create zero duplicates.
- Cached recipes open offline; JSON import is truthfully marked online-only.
- All Stage 5 tests and quality checks pass with zero regressions.
- User reviews and replies `Accepted` / `Yes`.
