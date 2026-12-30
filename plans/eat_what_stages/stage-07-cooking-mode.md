# Stage 7 — Cooking Mode

- **Status:** Pending
- **User Accepted:** No

## Objective

Deliver a focused, distraction-free, touch-friendly cooking mode (`Recipes/Cook.vue`) where users follow a recipe one step at a time, scale ingredient quantities live without mutating the saved recipe, run multiple independent client-side timers that survive route changes and background/resume, optionally confirm pantry stock deduction when finishing a meal, and cook cached recipes from start to finish completely offline.

## Dependencies

- Stage 6 accepted (`User Accepted: Yes`).
- Recipe detail view, `RecipeScaler`, and Dexie recipe cache from Stage 5 available.
- Pantry `ConsumePantryStock` / `cook_deduction` action from Stage 4 available.

## Scope & Deliverables

- **Dedicated cooking view (`resources/js/pages/Recipes/Cook.vue`):**
  - Minimal distraction layout (hides heavy sidebar/chrome, large readable typography, clean RTL/LTR mirroring).
  - Touch-friendly controls adhering strictly to `.ai/guidelines/ui-design.md` (minimum 48px tap targets, `12px 24px` button padding, `width: auto`, spacing/surfaces over borders, spring press feedback).
  - One-step-at-a-time instruction stepper with clear Previous / Next controls, step progress bar (exact step index / total — never fabricated), keyboard navigation support, and quick "start step timer" button when `timer_seconds` is set.
  - Collapsible/drawer scaled ingredients checklist (check off prepped items in local session state without mutating the database).
  - Screen Wake Lock API integration (progressive enhancement with clean fallback when unsupported or denied).
- **Live client-side serving scaling:**
  - Shared pure TypeScript decimal-safe scaling helper (`resources/js/lib/recipeScaling.ts`) mirroring server `RecipeScaler` rounding rules.
  - Adjusting servings updates ingredient quantities instantly client-side and **never** alters the persisted base `Recipe`.
- **Persistent multi-timer store (`resources/js/composables/useCookingTimers.ts`):**
  - Supports multiple concurrent timers with custom label, duration, pause/resume, reset, delete, and quick add presets.
  - Stores absolute wall-clock `endsAt` timestamps (plus remaining ms when paused) in reactive module state **and** persists them to Dexie `timers` store so timers stay accurate across Inertia route changes, browser backgrounding/resume, and page reloads.
  - Clear completion feedback: visual banner/badge, floating mini-timer bar across `AppLayout.vue` when navigating away from `Cook.vue`, optional Web Audio chime (respecting user gesture / mute toggle), and zero dependency on server requests.
- **Optional explicit pantry deduction:**
  - Per `plans/README.md` §7, completing cooking **never** changes pantry stock automatically. Stock consumption requires an explicit user-confirmed **"Add consumed ingredients to Pantry"** action (online or queued via Stage 3 `operationQueue` with `clientOperationId`).
- **Offline slice:**
  - Automatically cache a recipe (plus ingredients, steps, and units) into Dexie when entering cooking mode online, and surface an explicit **"Save for Offline Cooking"** action on `Recipes/Show.vue` with truthful cached status indicator.
  - Allow the full cooking flow (steps, ingredient scaling, checklist, multi-timers) to run 100% offline once cached.
  - When opening an uncached recipe offline, display an honest unavailable state explaining it must be saved online first (with quick link back to cached recipes).
- **Confirmed timer & stock prompt (`Q16`):** Optional explicit **"Record consumed ingredients in Pantry"** confirmation at the end (never automatic) + visual banner, muteable Web Audio chime, and optional mobile vibration for timers.
- **Docs:** `docs/cooking_mode.md` + `CHANGELOG.md` update.

## Out of Scope

- Web App Manifest, Workbox app-shell service worker, and 10-scenario Playwright offline suite (Stage 8).
- Voice control, background push notifications when browser is completely closed (post-v1; timers notify while app is open/resumed).

## Verification & Pest Tests

- **Vitest tests** (`resources/js/composables/__tests__/useCookingTimers.test.ts`, `resources/js/lib/__tests__/recipeScaling.test.ts`, `resources/js/pages/Recipes/__tests__/Cook.test.ts`): scaling precision (up/down/fractional, non-mutation), step navigation bounds, multiple independent timers running concurrently, wall-clock accuracy across simulated background/resume and navigation persistence via Dexie, timer pause/resume/reset/completion, uncached offline recipe guard, cached offline recipe renders full cook flow.
- **Pest feature tests** (`tests/Feature/CookingModeTest.php`): `/recipes/{recipe}/cook` route authorization (owner only, archived/inactive rules), optional `cook_deduction` endpoint creates exact `InventoryTransactionType::CookDeduction` ledger rows idempotently via `client_operation_id`, updates `meal_plan_entries.cooked_at` when linked, never mutates base recipe.
- **Quality gates:** `vendor/bin/pint --dirty --format agent`, `vendor/bin/phpstan analyse`, `vendor/bin/rector process --dry-run`, `npm run check`, `npm run types:check`, and full Pest + Vitest runs.
- **Docs:** `docs/cooking_mode.md`.

## Exit Criteria

- A cached recipe can be cooked end to end offline with accurate live serving scaling and independent multi-timers.
- Timers persist across Inertia navigation and background/resume using wall-clock timestamps.
- Saved recipes are never mutated by serving adjustments or ingredient prep check-offs.
- All Stage 7 tests and quality checks pass with zero regressions.
- User reviews and replies `Accepted` / `Yes`.
