# Stage 4 — Pantry & Inventory

- **Status:** Pending
- **User Accepted:** No

## Objective

Build the complete Pantry and Inventory workflow so users can search and manage ingredients, track current balances in `pantry_stocks` with low/empty indicators, mutate stock exclusively through auditable append-only `inventory_transactions` (idempotent via `client_operation_id`), and read/record supported stock changes offline with safe synchronization. (No `pantry_locations` in v1 per `plans/README.md` §1 & §5.3 unless approved in §6.8.)

## Dependencies

- Stage 3 accepted (`User Accepted: Yes`).
- Domain model, `UnitConverter`, and policies from Stage 2 available.
- Dexie DB, `operationQueue`, `useSyncEngine`, and `IdempotentOperationService` from Stage 3 available.
- Open decision `EW-07` (`pantry_locations` scope) confirmed.

## Scope & Deliverables

- **Ingredient management:**
  - Searchable ingredient selector (matches `ar` and `en` names and `slug`, respects `is_active`, includes system catalog `user_id = null` + user's custom ingredients).
  - CRUD for user-owned custom ingredients (with optional `ingredient_unit_conversions` entries) and soft-delete/deactivate toggle; system catalog stays read-only.
- **Pantry locations (`Q2`):** Lightweight CRUD, reorder (`sort_order`), default selection (`is_default`), and active/inactive toggle for `pantry_locations` seeded with `Fridge`, `Freezer`, and `Dry Pantry`.
- **Custom units & ingredients (`Q4`, `Q7`, `Q10`):** Dedicated Ingredients management page/tab alongside inline picker quick-create, supporting user-created custom units and optional ingredient-specific density conversions.
- **Negative stock & low-stock rules (`Q9`):** Strictly block negative balances on `consume`/`waste` (corrections go through explicit `adjustment`); highlight `0` as Out of stock and `< low_stock_threshold` as Low stock.
- **Transactional inventory actions (`app/Actions/Pantry/`):**
  - `AddPantryStock` (`stock_in`), `ConsumePantryStock` (`consume`), `AdjustPantryStock` (`adjustment`), and `RemovePantryStock` (`waste`).
  - Every action runs through `IdempotentOperationService` using `client_operation_id`, locks the `pantry_stocks` row (`lockForUpdate()`), converts units strictly via `UnitConverter` (rejecting incompatible units with clear validation errors — never guessing), rejects negative resulting stock unless an explicit adjustment permits it, increments `version`, and inserts immutable `inventory_transactions` rows with signed `quantity_delta`.
- **Responsive Vue/Inertia screens (`resources/js/pages/Pantry/`):**
  - `Pantry/Index.vue`: stock list grouped/filtered by location, category, low-stock, empty, expiring-soon, and active/inactive; practical sorting; quick add/consume/adjust/transfer actions; accessible forms meeting `.ai/guidelines/ui-design.md` (48px touch targets, surfaces before borders, horizontal-only table lines).
  - `Pantry/Show.vue` (or drawer/panel): item details, threshold/expiry editor, and chronological immutable `inventory_transactions` ledger.
  - `Pantry/Locations.vue` and `Ingredients/Index.vue` (or tabs/modals inside Pantry).
  - Skeleton loading states, empty states, and honest pending/synced/failed badges per row when local operations are queued.
- **Offline slice (Dexie + sync handler):**
  - Cache user's active `pantryItems`, `pantryLocations`, `ingredients`, `units`, and recent `inventoryTransactions` in Dexie.
  - Allow viewing cached pantry data offline.
  - Allow supported stock changes (`manual_add`, `purchase`, `consume`, `waste`, `adjustment`) offline by recording pending operations with stable `clientOperationId` in `operationQueue` and displaying them distinctly as `Pending sync` (never claiming server confirmation until synced).
  - Register pantry sync handler in `useSyncEngine` so reconnecting replays each queued operation once through `IdempotentOperationService`, preserves failed operations with error details, and refreshes local snapshots from the authoritative server response.
- **Docs:** `docs/pantry_and_inventory.md` + `CHANGELOG.md` update.

## Out of Scope

- Recipes, ingredient availability badges on recipes, and JSON import (Stage 5).
- Meal planning and shopping-list generation / stock-in from shopping list (Stage 6).
- Cooking-mode `cook_deduction` UI trigger (Stage 7).
- Service worker precaching of the app shell (Stage 8).

## Verification & Pest Tests

- **Pest feature tests** (`tests/Feature/PantryAndInventoryTest.php`): custom ingredient CRUD (system catalog mutation forbidden), `pantry_locations` CRUD & default handling, add/consume/adjust/waste/transfer flows creating exact immutable `inventory_transactions`, unit conversion success & incompatible unit rejection, negative stock prevention, low/empty/expiring filter accuracy, cross-user authorization denial, duplicate `client_operation_id` replay producing **exactly one** transaction, `is_active` filtering.
- **Vitest tests** (`resources/js/pages/Pantry/__tests__/` & `resources/js/offline/__tests__/pantry.test.ts`): offline pantry read from Dexie, queued offline stock mutation survives simulated reload, sync replay deduplication, failed sync retains pending operation, honest `Pending sync` UI state.
- **Quality gates:** `vendor/bin/pint --dirty --format agent`, `vendor/bin/phpstan analyse`, `vendor/bin/rector process --dry-run`, `npm run check`, `npm run types:check`, and full Pest + Vitest runs.
- **Docs:** `docs/pantry_and_inventory.md`.

## Exit Criteria

- Users can manage ingredients, locations, and pantry stock solely through traceable inventory transactions.
- Unit conversion edge cases and negative-stock protections are thoroughly tested.
- Cached pantry data is readable offline, and queued offline stock changes survive reload and synchronize once without duplicates.
- All Stage 4 tests and quality checks pass with zero regressions.
- User reviews and replies `Accepted` / `Yes`.
