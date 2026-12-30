# Stage 6 — Meal Planning & Shopping Lists

- **Status:** Pending
- **User Accepted:** No

## Objective

Turn recipes and pantry stock into a weekly or custom-range meal plan and a deduplicated, unit-safe shopping list. Users can assign recipes to day/meal slots with independent planned servings, generate shopping lists idempotently with optional non-mutating pantry stock deduction, manage manual items and check-offs, explicitly confirm moving purchased items into pantry stock, and keep the active plan and shopping list usable offline with deterministic purchased-state merge on reconnect.

## Dependencies

- Stage 5 accepted (`User Accepted: Yes`).
- `UnitConverter`, `RecipeScaler`, models, and policies from Stage 2 available.
- Pantry transaction actions from Stage 4 available (for explicit stock-in confirmation).
- Dexie DB, `operationQueue`, `useSyncEngine`, and `IdempotentOperationService` from Stage 3 available.

## Scope & Deliverables

- **Meal plans CRUD & entries:**
  - Create, edit, list, deactivate, and soft-delete `meal_plans` (`starts_on`, `ends_on`, `ar`/`en` name).
  - Add, edit, move/reorder, and delete `meal_plan_entries` (`planned_date`, `MealSlot`, `recipe_id`, independent `planned_servings`, `notes`).
  - Changing `planned_servings` never mutates the saved `Recipe`.
- **Shopping list generation (`app/Actions/Shopping/GenerateShoppingListFromMealPlan.php`):**
  - Scales every active `meal_plan_entry` using `RecipeScaler`.
  - Aggregates equivalent ingredients across compatible units using `UnitConverter` with explicit decimal rounding rules.
  - Keeps incompatible units as separate shopping items rather than guessing conversions.
  - When `deduct_pantry_stock` is enabled, compares required totals against compatible active `pantry_items` stock and records `required_quantity`, `pantry_covered_quantity`, and `quantity_to_buy` **without mutating pantry inventory**.
  - Computes a deterministic `source_hash` (e.g., ingredient + canonical unit + list context) so regenerating the list repeatedly updates requirements in place, never multiplies quantities, leaves `source = manual` items untouched, and preserves `is_purchased` state where appropriate (flagging clearly if new quantity exceeds already-purchased quantity).
- **Shopping list management & explicit stock-in:**
  - CRUD for `shopping_lists` (`active`, `completed`, `archived`) and manual `shopping_list_items`.
  - Toggle `is_purchased` (`purchased_at`, `version` increment) — checking off an item **never** automatically modifies pantry stock.
  - Explicit user-confirmed **"Add purchased items to Pantry"** action (`CommitPurchasedItemsToPantry`): lets the user select purchased items + target `pantry_location`, creates `purchase` `inventory_transactions` via Stage 4 actions (`client_operation_id` protected so retries never double-credit pantry stock), and records completion clearly.
- **Vue/Inertia screens:**
  - `MealPlans/Index.vue`, `MealPlans/Show.vue` (day × `MealSlot` calendar/list grid, touch-friendly serving stepper, "Generate Shopping List" button with `deduct_pantry_stock` toggle).
  - `ShoppingLists/Index.vue`, `ShoppingLists/Show.vue` (grouped unpurchased vs purchased, source badge `meal_plan` / `manual`, stock-covered breakdown, incompatible-unit notice, manual quick-add bar, explicit "Add purchased to Pantry" confirmation dialog).
- **Offline slice (Dexie + deterministic merge):**
  - Cache the active meal plan and active shopping list (with items) in Dexie.
  - Allow viewing and checking off shopping items and adding manual items offline via `operationQueue` (`clientOperationId`).
  - Register shopping sync handler in `useSyncEngine` using deterministic per-item conflict resolution: preserve concurrent `is_purchased` updates with explicit timestamp/version semantics rather than silently clobbering another tab/device's purchase toggle; never discard local pending edits on failure.
- **Confirmed planning & shopping defaults (`Q14a`–`Q14c`, `Q15`):** Named date-range `meal_plans` (auto-loading active week), locale-aware week start (`Saturday` for `ar`, `Monday` for `en`), multiple recipes per day + `MealSlot`, default `deduct_pantry_stock: true` (toggleable), `DECIMAL(14,4)` persisted with clean display rounding, and explicit **"Add purchased items to Pantry"** confirmation (never auto on check-off).
- **Docs:** `docs/meal_planning_and_shopping.md` + `CHANGELOG.md` update.

## Out of Scope

- Dedicated cooking mode and timers (Stage 7).
- Full PWA manifest/Workbox precaching and 10-scenario Playwright offline suite (Stage 8).
- Multi-user shared household shopping lists (post-v1).

## Verification & Pest Tests

- **Pest feature & unit tests** (`tests/Feature/MealPlanningAndShoppingTest.php`, `tests/Unit/GenerateShoppingListTest.php`): meal plan CRUD & slot assignments, planned servings never mutate saved recipe, scaling + compatible-unit aggregation, incompatible units kept separate without guessing, `deduct_pantry_stock` on/off without mutating pantry, idempotent regeneration (zero duplicate rows or multiplied quantities, manual items preserved, `is_purchased` preserved), checking off does not touch pantry, explicit stock-in confirmation creates `purchase` transactions once per `client_operation_id`, cross-user authorization denial.
- **Vitest tests:** offline shopping check-off + manual add queued in Dexie, survives simulated reload, deterministic merge preserves purchased state on concurrent update, explicit stock-in confirmation dialog flow.
- **Quality gates:** `vendor/bin/pint --dirty --format agent`, `vendor/bin/phpstan analyse`, `vendor/bin/rector process --dry-run`, `npm run check`, `npm run types:check`, and full Pest + Vitest runs.
- **Docs:** `docs/meal_planning_and_shopping.md`.

## Exit Criteria

- Users can plan recipes/servings and generate deduplicated, unit-safe, pantry-aware shopping lists.
- Repeated generation never multiplies quantities and never mutates pantry stock automatically.
- Explicit stock-in creates auditable idempotent `purchase` transactions only when confirmed.
- Active shopping lists work offline and synchronize safely without losing checked/purchased state.
- All Stage 6 tests and quality checks pass with zero regressions.
- User reviews and replies `Accepted` / `Yes`.
