# EatWhat — Product & Implementation Plan

> **Active Gated Execution Tracker:** [plans/eat_what_stages/README.md](eat_what_stages/README.md) (Stages 0–9, strictly one stage at a time with explicit user acceptance).

> This document is the product-level source of truth for the first release. Phase documents in `plans/phases/` own the implementation checklist and acceptance criteria for each phase. Update this document when a product decision changes; do not silently invent a different behavior during implementation.

## 1. Product direction

EatWhat is a personal kitchen management app. It helps the user answer four everyday questions:

1. What ingredients do I have?
2. What can I cook with them?
3. What should I plan to cook?
4. What do I need to buy?

The product is not a grocery delivery marketplace, social recipe network, nutrition/medical tracker, or multi-household collaboration tool in the first release.

### First-release principles

- Personal, practical, low-friction kitchen workflows.
- Recipe and pantry data are reusable across planning, shopping, and cooking.
- Laravel is authoritative for persistence, validation, authorization, and business rules.
- Vue + TypeScript owns interactive UI state and offline-capable workflows.
- Inertia is the application bridge; do not introduce a separate API layer without a concrete need.
- Offline support is progressive and explicit. Never claim a workflow works offline until verified with the network disabled.
- Prefer clear domain rules and small, testable features over premature abstractions.

### Out of scope unless explicitly approved

- Household invitations, shared accounts, roles, and collaboration.
- Barcode scanning and external grocery/provider integrations.
- Nutrition calculations, calorie goals, medical/diet advice, and automatic health scoring.
- AI recipe generation or automatic ingredient substitutions.
- Multiple currencies, multi-store price comparison, and delivery checkout.
- Complex pantry locations (freezer/fridge/cupboards) until a real workflow requires them.

## 2. Existing repository baseline and required cleanup

The repository currently has Laravel 13, PHP 8.4+, Inertia 3, Vue 3, TypeScript, Tailwind CSS 4, shadcn-vue/Reka UI, Vue I18n, and a Laravel starter foundation. The current web route is only the Inertia Welcome page; the product screens and domain are not implemented yet.

Before feature work:

- Inspect current code, migrations, dependencies, and project conventions. Do not assume the roadmap is already implemented.
- `resources/css/app.css` currently contains MixWallet branding/tokens and duplicated base-layer rules. Replace this with the approved EatWhat design system; do not preserve unrelated MixWallet branding.
- Confirm the installed shadcn-vue component style and generated component APIs before using examples from docs.
- PWA/Workbox and Dexie are roadmap decisions, not assumed installed dependencies. Verify package state and add them in the relevant phase.
- Keep the current Vue/Inertia architecture. Do not switch to Livewire or add a second frontend/backend architecture.

## 3. UX and visual design contract

All screens and reusable components must follow:

- `.ai/guidelines/ui-design.md`
- `.ai/skills/web-design-guidelines/references/command.md`
- `.ai/skills/shadcn-vue/SKILL.md` and its relevant rules/customization references.

If rules conflict, prioritize accessibility, truthful feedback, data safety, and platform behavior. The motion examples in the UI guideline are inspiration for high-quality interaction, not a requirement to add elaborate animation to every control. Respect `prefers-reduced-motion`.

### 3.1 Visual identity

Use the approved EatWhat direction as the starting point:

- Primary brand: forest green (`#166534`).
- Accent: warm orange (`#F97316`), used sparingly for highlights and secondary emphasis.
- Light background: warm off-white (`#FAFAF5`).
- Dark mode: designed charcoal/green surfaces, not a mechanical inversion.
- Friendly, calm, modern kitchen feel. Avoid a grocery marketplace look.
- Logo concept: a simple bowl/food mark with a leaf; it must remain legible at app-icon and favicon sizes.

These are brand direction values, not permission to hardcode colors throughout components. Confirm contrast and tune exact shades in the design-token implementation.

### 3.2 Theme and semantic tokens

Use the existing global CSS entry point `resources/css/app.css` as the single source for theme variables. Do not create a second theme CSS file.

Define Light and Dark values for shadcn semantic tokens:

- `background`, `foreground`
- `card`, `card-foreground`
- `popover`, `popover-foreground`
- `primary`, `primary-foreground`
- `secondary`, `secondary-foreground`
- `muted`, `muted-foreground`
- `accent`, `accent-foreground`
- `destructive`
- `border`, `input`, `ring)
- `chart-1` through `chart-5` only if a real chart needs them
- `sidebar` token family only if the chosen app shell uses a sidebar.

Register tokens using Tailwind CSS 4 `@theme inline`. Add brand-only tokens (for example brand green/orange) separately from semantic state tokens. Status colors must communicate status, never brand decoration. Avoid raw Tailwind palette colors and manual `dark:` color overrides in feature components; consume semantic tokens.

Theme behavior:

- Support Light, Dark, and System.
- Use class-based dark mode on the root element, compatible with Tailwind 4 and shadcn-vue.
- Persist the user's explicit choice; System follows OS preference.
- Prevent a visible flash of the wrong theme on initial load where the stack permits.
- Set `color-scheme` and browser `theme-color` consistently.
- Test theme switching, reload persistence, System changes, and keyboard operation.

### 3.3 Layout, spacing, and components

- Separate sections with whitespace first; use borders only when they communicate structure or state.
- Use background/surface changes to group related content. Avoid outlining every card and panel.
- Keep approximately 24px separation between major sections on desktop; reduce responsively where needed.
- Do not stack multiple dividers on the same visual boundary. Tables use horizontal separators only.
- Inputs retain a visible border with adequate contrast (at least 3:1 against adjacent colors).
- Buttons are content-width by default, with comfortable horizontal padding and a minimum 44px touch target (prefer 48px for primary touch controls). Icon buttons need an accessible name and a generous hit area.
- Keep consistent radius, typography scale, elevation, and icon sizing through tokens and shared components.
- Use shadcn-vue primitives and variants before custom markup. Use `FieldGroup`/`Field` for forms, correct InputGroup primitives, and semantic tokens.
- Do not add arbitrary z-index to shadcn overlay primitives.
- Use `gap-*`, not `space-x-*`/`space-y-*`. Prefer `size-*` when width and height are equal. Use the project's `cn()` utility for conditional class composition.

### 3.4 Accessibility and interaction

Every screen must satisfy:

- Semantic HTML: buttons for actions, links for navigation, correct headings hierarchy, and a skip link to main content.
- Every input has a visible or screen-reader label, a meaningful name, and the correct input type/autocomplete/inputmode.
- Icon-only controls have `aria-label`; decorative icons are hidden from assistive technology.
- All interactive controls are keyboard operable and show visible `:focus-visible` states.
- Validation errors appear beside their fields; focus the first invalid field after failed submission.
- Async status/toast updates use an appropriate live region.
- Destructive actions require confirmation or a reversible undo window. Never immediately delete on an accidental tap.
- Dialogs/sheets manage focus, trap focus where appropriate, return focus to the trigger, and contain their scroll.
- Do not rely on color alone to convey status.
- Respect zoom, reduced motion, safe areas, and touch interactions. Gestures always have a tap/click and keyboard alternative.
- Long user-generated content must wrap or truncate intentionally; empty data must have a designed empty state.

### 3.5 Motion and perceived performance

- Use motion to clarify cause/effect, not as decoration on every element.
- Prefer transform/opacity animations; never use `transition: all`.
- Use interruptible easing/spring-like motion for small interactions where it improves feedback.
- Keep common transitions short and calm; do not force an 800ms animation on every button.
- Provide reduced-motion alternatives.
- Skeletons must match the final content layout to avoid layout jumps.
- Use optimistic updates only for reversible local UI state or operations with a defined rollback/reconciliation strategy.
- Do not show a remote write as saved, purchased, consumed, synchronized, or completed before the server confirms it.
- Never invent progress percentages, counters, or success messages. If progress is unknown, show an honest indeterminate state and useful status text.
- Keep loading, empty, error, offline, pending-sync, and success states designed for every major data screen.

## 4. Navigation and application shell

### Desktop

Use a compact left sidebar with the EatWhat mark/name and primary navigation:

1. Overview
2. Pantry
3. Recipes
4. Meal Planner
5. Shopping List

Place Settings and account actions at the bottom. Keep the active destination visually clear. The content area uses a consistent page header with title, short context where useful, and one primary action.

### Mobile

Use a mobile-first layout with a compact top bar and bottom navigation for the five primary destinations. Keep secondary actions in page-level menus or sheets. Respect safe-area insets. Avoid desktop tables overflowing the viewport; switch to cards or a deliberate horizontally scrollable table only when justified.

### Global shell elements

- Skip link and main landmark.
- Page title and navigation landmarks.
- Theme control (Light / Dark / System).
- Language control (English / Arabic) when localization is enabled.
- Online/offline status and pending-sync count, without noisy persistent alerts.
- Global toast/live region.
- Account menu and logout.
- A consistent confirmation pattern for destructive actions.

## 5. Screen inventory and UX requirements

Every screen below must be designed for desktop and mobile, and must include loading, empty, error, validation, and permission states where applicable. Offline states are specified per phase and must be honest.

### 5.1 Authentication

| Screen | Main content and actions | Key states |
|---|---|---|
| Sign in | Email, password, remember me, submit, password reset link | Validation, invalid credentials, submitting |
| Register | Name, email, password, confirmation | Validation, duplicate email, submitting |
| Forgot password | Email and send reset link | Sent confirmation, unknown email-safe response, validation |
| Reset password | New password and confirmation | Expired/invalid token, validation, success |

Reuse the Laravel starter authentication flow where available; do not redesign authentication without a product requirement.

### 5.2 Overview dashboard

**Route:** `/` (authenticated home)

- Greeting and current date.
- Quick actions: Add pantry item, Add recipe, Plan a meal.
- Pantry summary: total tracked ingredients and low/out-of-stock highlights.
- Today's planned meals with links to recipe/cooking mode.
- Active shopping list preview and remaining item count.
- Recently added/used recipes only if useful data exists.
- Empty first-use state that guides the user to add ingredients or recipes.
- No fabricated analytics, calorie totals, or data that cannot be calculated reliably.

### 5.3 Pantry

| Screen | Main content and actions | Key states |
|---|---|---|
| Pantry overview | Search, filters, sort, ingredient rows/cards, quantity + unit, stock status, add-stock action | First-use empty, no filter results, loading, offline/cached |
| Add stock | Ingredient picker, quantity, unit, optional note/expiry date if approved, save | Validation, duplicate stock handling, offline pending |
| Stock details/history | Current quantity, unit, transaction timeline, add/consume/adjust actions | No history, failed sync, stale data |
| Adjust/consume stock | Action type, amount, unit, reason/note, confirmation summary | Insufficient stock, invalid unit/quantity, conflict |

UX rules:
- Make quantity and unit readable at a glance.
- Never silently overwrite a quantity; every stock mutation creates an inventory transaction.
- Show low/empty state with text/icon as well as color.
- Filters/search should be URL-addressable when practical.
- Do not add pantry-location management to v1 unless confirmed.

### 5.4 Ingredients and units

Ingredients are managed primarily through searchable pickers and a dedicated management screen only if needed.

| Screen / surface | Main content and actions |
|---|---|
| Ingredient picker | Search existing ingredients, show translated name, optional category, select or create |
| Ingredient create/edit | Arabic and English name, optional description/category, default unit if domain rules support it, active state |
| Unit reference | Name/symbol, dimension, precision/display rules, active state; seeded reference data in normal use |

Avoid duplicate ingredients. Search should normalize whitespace/case and support Arabic/English names. Do not auto-create a near-match without user confirmation.

### 5.5 Recipes

| Screen | Main content and actions | Key states |
|---|---|---|
| Recipe library | Search, category/tag filters, sort, recipe cards/list, create/import actions | No recipes, no results, loading, offline cached |
| Recipe details | Image if present, title, summary, servings, prep/cook time, ingredients, steps, availability, plan/cook actions | Missing optional metadata, unavailable ingredients, offline |
| Create recipe | Structured form for title, description, servings, prep/cook time, ingredients, ordered steps, categories/tags, optional image | Validation, ingredient selection, unsaved changes |
| Edit recipe | Same sections prefilled; save/cancel/archive | Dirty form, validation, archive confirmation |
| Quick JSON import | Paste/upload JSON, validate/preview, map unresolved ingredients, confirm import | Invalid JSON, schema version mismatch, duplicate, partial row errors |
| Import result | Created/updated/skipped/rejected summary with actionable row/field errors | Empty result, retry-safe repeated import |

Recipe form behavior:
- Ingredient rows support amount + unit + ingredient; add/remove/reorder.
- Steps are ordered, editable, and reorderable with keyboard alternatives.
- Base servings are explicit.
- Serving scaling is a presentation/calculation and never mutates saved base quantities.
- Image upload is optional and must have size/type validation and a storage strategy.
- Availability is an informative calculation, not an automatic change to pantry stock.

### 5.6 Meal planner

| Screen | Main content and actions | Key states |
|---|---|---|
| Planner week | Week navigation, date headings, meal slots, planned recipe cards, add/edit/remove | Empty week, no recipes, offline cached |
| Add/edit planned meal | Date, meal slot, recipe search, servings, optional note | Validation, unavailable recipe, duplicate slot policy |
| Planned meal details | Recipe summary, servings, availability, open recipe/cooking mode | Recipe archived/deleted, stale offline record |

- The week view is the default planning view; do not build a complex calendar dependency without need.
- On mobile, present a single-day agenda with previous/next day or compact week navigation.
- A planned serving count is separate from recipe base servings.
- Meal slots should be a fixed backed enum (for example breakfast/lunch/dinner/snack) unless user-defined slots become a requirement.

### 5.7 Shopping list

| Screen | Main content and actions | Key states |
|---|---|---|
| Active shopping list | Grouped items, quantity/unit, checkbox/purchased state, add manual item, regenerate/update from plan | Empty list, offline, pending sync |
| Generate/reconcile list | Select planning range and stock deduction behavior, preview required vs available vs to-buy | Incompatible units, no planned meals, no pantry stock |
| Item editor | Name/ingredient, amount, unit, optional note, source (manual/meal plan) | Validation, duplicate/merge decision |
| List history | Previous/completed lists and completion date | No history |

- Generate from planned meals without multiplying quantities on repeated generation.
- Subtract pantry stock only when units are compatible and conversion is known.
- Keep unconvertible items separate and explain why; never guess.
- Checking an item as purchased does not silently increase pantry stock. Offer an explicit “Add to pantry” action if desired.
- On mobile, checkboxes must have a large touch target and the item text must remain readable.

### 5.8 Cooking mode

**Route:** recipe-specific focused view.

- Full-screen/focused layout with recipe title and serving selector.
- One instruction step at a time with previous/next and step progress.
- Scaled ingredient amounts available without modifying the recipe.
- Multiple independent timers with labels, duration, pause/resume/cancel.
- Keep timers alive across route changes while the app remains open; define and test background/resume behavior on supported browsers.
- Clear completion feedback and sound/vibration only when permitted and user settings allow.
- Prevent accidental exit where practical, but never trap the user.
- Works offline only after the recipe and required data have been cached.

### 5.9 Settings

| Screen | Main content and actions |
|---|---|
| Preferences | Theme: System/Light/Dark; language: English/Arabic; measurement display preferences if approved |
| Account | Name/email, password update, logout |
| Offline & storage | Connection state, pending operations, last successful sync, retry failed operations, clear local cache with warning |
| About | App version and basic product information |

Do not expose destructive “clear data” actions without explaining what is local, what is on the server, and whether pending changes will be lost.

## 6. Proposed domain schema

This is the v1 schema proposal derived from the workflows above. Before migrations, compare it with existing migrations/models and record any deviation. Keep it minimal; do not add speculative tables.

### 6.1 Common conventions

- Existing `users` table remains the account identity; domain records are owned by `user_id` unless explicitly reference data.
- Use UUID primary keys for records that may be created offline or referenced by other offline-created records. Keep the existing users primary key as-is.
- Use a UUID `client_operation_id` for each queued write; enforce server-side uniqueness in the appropriate ownership scope.
- User-facing text fields are JSON translations with `ar` and `en` keys, following `.ai/guidelines/database_conventions.md`. Do not translate technical identifiers, email, symbols, hashes, or usernames.
- Every module table includes `is_active` with a sensible default, following the repository guideline. For user-owned soft-deletable records, define how inactive and deleted records differ.
- Fixed-value fields use PHP backed string enums; database columns remain strings, not database-native ENUMs.
- Quantities use DECIMAL, never FLOAT/DOUBLE. Use consistent precision (initial proposal: DECIMAL(14,4)) and document rounding per operation.
- Add foreign keys, unique constraints, and indexes based on actual query paths. Scope uniqueness by owner where appropriate.
- Prefer restrictive or explicit archival behavior for referenced records; do not cascade-delete history.
- Use timestamps. Add `deleted_at` only where restore/archive semantics require it.

### 6.2 Reference data

**units**
- `id` UUID
- `name` JSON {ar,en}
- `symbol` string (for example g, kg, ml, cup)
- `dimension` backed enum/string: mass, volume, count, length, other
- `precision` unsigned tiny integer or equivalent display precision
- `is_active`, timestamps

**unit_conversions**
- `id` UUID
- `from_unit_id`, `to_unit_id`
- `factor` DECIMAL(20,10)
- `is_active`, timestamps
- Unique pair and no self-conversion row required.
- Only create generic conversions within compatible dimensions. Do not infer volume-to-mass conversion without ingredient-specific density data (not v1).

**ingredients**
- `id` UUID
- `user_id` nullable only if the product explicitly supports shared global seed ingredients; otherwise owner-scoped
- `name` JSON {ar,en}
- `description` JSON {ar,en}, nullable
- `category` optional FK or backed enum only after category taxonomy is decided
- `default_unit_id` nullable FK only if a reliable default exists
- `is_active`, timestamps, optional soft delete
- Owner-scoped normalized-name uniqueness must be designed carefully for JSON fields; do not rely on a naive unique JSON index.

### 6.3 Pantry and inventory

**pantry_stocks**
- `id` UUID
- `user_id`
- `ingredient_id`
- `unit_id`
- `quantity` DECIMAL(14,4), non-negative current balance
- optional `expires_on` only if expiry tracking is confirmed in the v1 UX
- `is_active`, timestamps
- Unique owner + ingredient + unit (or an explicitly documented stock-batch model if expiry batches are approved).

**inventory_transactions**
- `id` UUID
- `user_id`
- `pantry_stock_id`
- `type` backed enum: stock_in, consume, adjustment, waste (final cases to match UI)
- `quantity_delta` DECIMAL(14,4), signed
- `unit_id`
- `reason` JSON {ar,en} or nullable note JSON depending on UX
- `client_operation_id` UUID, unique per owner
- optional `source_type` / `source_id` only if a concrete link to recipe/meal plan is implemented
- timestamps
- Transactions are append-only audit records. Correct mistakes with a compensating transaction; do not edit historical deltas silently.

### 6.4 Recipes

**recipes**
- `id` UUID
- `user_id`
- `name` JSON {ar,en}
- `description` JSON {ar,en}, nullable
- `base_servings` unsigned integer
- `prep_time_minutes`, `cook_time_minutes` nullable unsigned integers
- `image_path` nullable string
- `is_active`, timestamps, optional soft delete

**recipe_ingredients**
- `id` UUID
- `recipe_id`
- `ingredient_id`
- `quantity` DECIMAL(14,4)
- `unit_id`
- `sort_order` unsigned integer
- optional translated `note` JSON {ar,en}
- timestamps
- Prevent duplicate ingredient rows only if the UX explicitly merges them; otherwise allow separate rows for distinct preparation uses.

**recipe_steps**
- `id` UUID
- `recipe_id`
- `instruction` JSON {ar,en}
- `sort_order` unsigned integer
- optional `duration_seconds` for suggested timer defaults
- timestamps

**recipe_categories** and **recipe_category**
- Category reference table with translated name, active flag; pivot with recipe/category foreign keys.
- Use only if the first-release category filter is retained.

**recipe_tags** and **recipe_tag**
- User-defined translated tags and pivot, only if tags are confirmed as distinct from categories. Do not implement both taxonomies by default.

### 6.5 Meal planning

**meal_plans**
- `id` UUID
- `user_id`
- `starts_on`, `ends_on` dates
- `is_active`, timestamps
- Decide whether there is one active plan per user or plans are created by date range; enforce the chosen rule.

**meal_plan_entries**
- `id` UUID
- `meal_plan_id`
- `recipe_id`
- `planned_for` date
- `meal_slot` backed enum string: breakfast, lunch, dinner, snack
- `servings` unsigned integer
- optional translated `note` JSON {ar,en}
- `client_operation_id` UUID nullable/unique per owner for offline writes
- timestamps
- Define whether multiple recipes per meal slot are allowed; do not assume one slot equals one recipe without documenting the UX.

### 6.6 Shopping

**shopping_lists**
- `id` UUID
- `user_id`
- `name` JSON {ar,en} or a generated date-range label if custom names are not required
- `status` backed enum: active, completed, archived
- optional `generated_from` metadata / planning range stored in typed columns or JSON only when required for repeat-safe reconciliation
- `is_active`, timestamps

**shopping_list_items**
- `id` UUID
- `shopping_list_id`
- nullable `ingredient_id` (manual free-text items are allowed)
- `name` JSON {ar,en} for manual items and snapshot display; define source-of-truth behavior for linked ingredients
- `quantity` DECIMAL(14,4), nullable for quantity-free items
- nullable `unit_id`
- `status` backed enum: needed, purchased
- `source` backed enum: manual, meal_plan
- optional `source_key`/generation reference for idempotent reconciliation
- `sort_order`, `client_operation_id`, timestamps
- Repeated generation updates/reconciles generated rows; it must not blindly append duplicates.

### 6.7 Relationships overview

```mermaid
erDiagram
    USERS ||--o{ INGREDIENTS : owns
    USERS ||--o{ PANTRY_STOCKS : owns
    USERS ||--o{ RECIPES : owns
    USERS ||--o{ MEAL_PLANS : owns
    USERS ||--o{ SHOPPING_LISTS : owns
    INGREDIENTS ||--o{ PANTRY_STOCKS : tracked_as
    UNITS ||--o{ PANTRY_STOCKS : measured_in
    PANTRY_STOCKS ||--o{ INVENTORY_TRANSACTIONS : history
    RECIPES ||--o{ RECIPE_INGREDIENTS : contains
    INGREDIENTS ||--o{ RECIPE_INGREDIENTS : used_by
    UNITS ||--o{ RECIPE_INGREDIENTS : measured_in
    RECIPES ||--o{ RECIPE_STEPS : instructions
    MEAL_PLANS ||--o{ MEAL_PLAN_ENTRIES : schedules
    RECIPES ||--o{ MEAL_PLAN_ENTRIES : planned
    SHOPPING_LISTS ||--o{ SHOPPING_LIST_ITEMS : contains
    INGREDIENTS o|--o{ SHOPPING_LIST_ITEMS : references
```

### 6.8 Schema decisions that must be confirmed before migrations

The agent must not silently decide these:
- Single stock balance per ingredient+unit vs stock batches with expiry dates.
- Whether pantry locations are required in v1.
- Whether categories, tags, or both are required.
- Whether meal slots can contain multiple recipes.
- Whether users can create custom units or only use seeded units.
- Whether recipes and ingredients are private per user or can reference shared global catalog records.
- Whether recipe images are local uploads in v1.
- Exact archive/delete policy and unique constraints for every owner-scoped table.

If an answer is not implied by current code or existing product decisions, present the smallest set of blocking questions before implementing the affected migration. Do not block unrelated foundation work.

## 7. Core business workflows and invariants

### Pantry

1. Search/select an ingredient.
2. Enter quantity and a supported unit.
3. Create/update the stock balance inside a database transaction.
4. Append an inventory transaction with a unique client operation ID.
5. Return the authoritative balance and transaction result.
6. On retry, return the prior result instead of applying the same delta twice.

### Recipe creation

1. Validate recipe metadata and base servings.
2. Resolve ingredient IDs; never silently create a near-duplicate.
3. Validate every quantity and unit.
4. Persist recipe, ingredient rows, and ordered steps atomically.
5. Preserve the base recipe quantities as entered.
6. Compute serving-scaled values at read/presentation time or in a pure calculation; never mutate stored values.

### Meal planning

1. Select a date/slot and recipe.
2. Enter planned servings.
3. Validate recipe ownership/availability and slot policy.
4. Persist a plan entry with stable ID.
5. Show it in the week/day view.

### Shopping list generation

1. Select a date range or plan.
2. Aggregate ingredient requirements by compatible ingredient/unit.
3. Scale each recipe ingredient by planned servings / recipe base servings.
4. Convert only with known compatible unit conversions.
5. Subtract pantry stock only when unit compatibility is certain and the user enabled stock deduction.
6. Reconcile generated items idempotently; preserve manual items and purchased state according to documented rules.
7. Show unconvertible requirements separately with a clear explanation.

### Cooking mode

1. Load recipe and steps; ensure offline cache when offline is required.
2. Select servings and calculate scaled ingredient quantities without writing to recipe.
3. Navigate steps and run independent client-side timers.
4. Do not change pantry stock automatically when cooking is completed. Stock consumption requires an explicit user action/workflow.

## 8. Implementation sequence

Follow the phase documents in order. Each phase should be delivered as a small reviewable change, not one giant agent task.

### Phase 01 — Foundation and design system

1. Inspect repository state, scripts, routes, current migrations, generated shadcn components, and installed packages.
2. Remove unrelated MixWallet theme content and implement EatWhat semantic tokens in `resources/css/app.css`.
3. Implement Light/Dark/System using the documented Vite approach and persist preference safely.
4. Build a temporary UI showcase page for every primitive used by the product: Button, Badge, Card, Input, Textarea, Select/Combobox, Checkbox, RadioGroup, ToggleGroup, Switch, Field, Dialog, AlertDialog, Sheet/Drawer, DropdownMenu, Tabs, Skeleton, Toast/sonner, Separator, Table, and Empty states.
5. Verify keyboard, focus, touch targets, reduced motion, contrast, and both themes before feature pages.
6. Implement responsive application shell and navigation.
7. Verify PHP, Vue, build, and test tooling; add missing Vitest/Playwright/PWA/Dexie dependencies only in the phase that needs them.
8. Add CI and local setup documentation.

**Exit:** stable theme, component showcase, app shell, clean build, tests and CI.

### Phase 02 — Domain and schema

1. Resolve the schema questions in section 6.8.
2. Create migrations with UUIDs, foreign keys, indexes, constraints, and rollback behavior.
3. Add enums, models, casts, relationships, factories, and seed data.
4. Add ownership/authorization policies and Form Requests or equivalent validation.
5. Add feature documentation under the repository's established feature-doc location and update this plan when decisions change.
6. Test constraints, translations, enums, ownership, and empty-database migration.

**Exit:** domain is persisted and protected; no feature UI depends on guessed schema.

### Phase 03 — Pantry and inventory

1. Ingredient search/picker and create flow.
2. Pantry overview with search/filter/sort and responsive states.
3. Stock-in, consume, adjustment, and transaction history.
4. Atomic balance + transaction write and idempotency.
5. Add offline read/write slice for pantry if the sync foundation is ready; otherwise clearly scope what is online-only and preserve the interface boundary.

**Exit:** traceable stock operations and reliable quantity calculations.

### Phase 04 — Recipes and quick import

1. Recipe library and detail screen.
2. Recipe create/edit form with ingredient rows and ordered steps.
3. Category/tag behavior only after the taxonomy decision.
4. Availability calculation using pantry balances.
5. Versioned JSON schema, example payload, preview/validation, explicit ingredient resolution, atomic import, and idempotency.
6. Recipe cache/read offline behavior.

**Exit:** full recipe lifecycle and safe retryable import.

### Phase 05 — Meal planning and shopping

1. Week planner and mobile day agenda.
2. Add/edit/remove planned meals and serving counts.
3. Shopping generation preview.
4. Unit-aware aggregation and pantry deduction.
5. Active list, manual items, purchased state, history.
6. Idempotent regeneration and offline list interactions.

**Exit:** a plan reliably produces a useful list without duplicate quantities or silent stock mutations.

### Phase 06 — Cooking mode

1. Focused responsive cooking screen.
2. Serving scaling calculation.
3. Step navigation and progress.
4. Multiple independent timers and accessible completion feedback.
5. Cache recipe data for complete offline cooking.
6. Test navigation/background/resume behavior supported by target browsers.

**Exit:** cached recipe can be cooked start-to-finish offline.

### Phase 07 — PWA and offline completion

1. Manifest, icons, install metadata, and theme color.
2. Workbox/service worker app-shell and static asset caching.
3. Dexie schema/migrations and user-scoped local data.
4. Outbox with stable operation IDs, retry/backoff, and idempotent server handlers.
5. Conflict behavior per record type; no global last-write-wins.
6. Pending/failed/synced indicators, manual retry, safe logout/account switch.
7. Test offline-first, reconnection, duplicate delivery, service-worker update, and storage eviction.

**Exit:** documented offline scenarios pass on real supported browsers; local changes are never silently discarded.

### Phase 08 — Hardening and release

1. Authorization and tenant/owner isolation checks.
2. Validation, upload safety, CSRF/session security, rate limits where needed.
3. Accessibility and keyboard audit against the guidelines.
4. Responsive/device and browser testing.
5. Query performance, pagination, and list virtualization for large lists.
6. Backup/restore, deployment, monitoring, and error reporting.
7. Full regression and release checklist.

**Exit:** release candidate meets security, usability, performance, accessibility, and recovery criteria.

## 9. Testing strategy and acceptance matrix

### Backend — Pest

For every domain feature, test:
- Happy path and validation failures.
- Authorization and cross-user data isolation.
- JSON translations with `ar` and `en`.
- Enum casting/defaults and rejection of invalid values.
- Decimal quantity calculations and rounding.
- Foreign-key/unique constraints and delete/archive behavior.
- Database transaction rollback on partial failure.
- Idempotent retry of writes/imports.
- Inactive record behavior.
- Query filtering, sorting, pagination, and ownership scopes.

Required domain cases:
- Inventory delta, insufficient stock, zero/negative quantity, incompatible units, concurrent/repeated operation ID.
- Recipe serving scaling, zero base servings rejection, ordered steps, ingredient ownership, import schema mismatch, duplicate import, no partial writes.
- Meal plan slot policy, date boundaries, planned servings, archived recipe behavior.
- Shopping aggregation, compatible conversions, incompatible conversions, pantry deduction, repeated generation, purchased/manual item preservation.
- Timer logic is client-side and belongs in frontend tests.

### Frontend — Vitest

- Pure calculations: serving scaling, unit conversion display, shopping aggregation preview.
- Composables: theme preference, online status, sync status, timer lifecycle.
- Components: form validation, keyboard interaction, disabled/loading states, empty/error/skeleton states.
- Accessibility assertions for labels, accessible names, roles, and focus behavior where practical.

### Browser — Playwright

Critical journeys:
1. Sign in and open dashboard.
2. Add ingredient stock and verify balance/history.
3. Consume stock and verify transaction.
4. Create recipe with ingredients and ordered steps.
5. Import valid JSON; reject invalid JSON without partial writes; repeat import without duplicates.
6. View recipe availability.
7. Plan a recipe for a day with a different serving count.
8. Generate shopping list; verify stock deduction and aggregation.
9. Mark shopping item purchased and verify it remains after reload.
10. Enter cooking mode, scale servings, navigate steps, run multiple timers.
11. Switch Light/Dark/System, reload, and verify persistence.
12. Test mobile navigation and forms at narrow viewport.
13. Test offline scenarios explicitly with network disabled and reconnected; assert pending operations survive refresh and are not duplicated.

### Per-screen manual review

- [ ] Desktop, tablet, and mobile layouts.
- [ ] Light and Dark themes.
- [ ] Keyboard-only navigation and visible focus.
- [ ] Screen-reader names/labels and semantic landmarks.
- [ ] Loading, skeleton, empty, error, validation, disabled, and success states.
- [ ] Long Arabic/English strings and RTL layout when Arabic is enabled.
- [ ] Touch targets and safe areas.
- [ ] Reduced-motion preference.
- [ ] No horizontal overflow or obscured focused controls.
- [ ] Offline/pending/failed sync states where supported.

### Commands and CI

Use the actual scripts present in the repository; do not invent command names. At minimum, CI must run:
- Composer dependency validation/install.
- Laravel/Pest test suite.
- PHPStan.
- Rector dry-run only (never mutate files in CI).
- Frontend type check and lint/check script.
- Vitest.
- Production Vite build.
- Playwright critical smoke suite in the configured CI environment.

Report actual command output and failures. Never mark a checklist item complete because code was merely generated.

## 10. Agent execution contract

The implementation agent must:

1. Read this plan and the relevant phase file before starting.
2. Read applicable `.ai/guidelines/*` and skills before editing.
3. Inspect the existing implementation and reuse current conventions.
4. Work on one small vertical slice at a time; do not implement an entire phase in one unreviewable change.
5. State the exact files and behavior it intends to change before broad changes.
6. Never invent product decisions for unresolved items in section 6.8.
7. Keep Laravel authoritative; do not duplicate business rules only in Vue.
8. Add/adjust tests with each behavior change.
9. Run targeted tests first, then the relevant broader checks.
10. Update the phase checklist only after tests and acceptance criteria pass.
11. Report changed files, schema changes, commands run, actual results, and unresolved decisions.
12. Do not add unrelated dependencies, abstractions, UI effects, or features.

### First agent task

Start with **Phase 01 only**. Inspect the repository, then deliver the theme + theme switching + component showcase + responsive app shell as a reviewable slice. Do not start pantry/recipe domain implementation until the UI foundation is reviewed and accepted.

## 11. Definition of done

A feature is done only when:
- Its user workflow is implemented end to end.
- Its UI follows this plan and all applicable guidelines.
- Desktop/mobile, Light/Dark, keyboard, validation, empty/error/loading states are covered.
- Backend rules are enforced and authorized on Laravel.
- Automated tests cover the important behavior and edge cases.
- Offline behavior is tested before it is advertised.
- Documentation and phase checklist reflect the implementation.
- The agent reports actual verification results and remaining limitations.
