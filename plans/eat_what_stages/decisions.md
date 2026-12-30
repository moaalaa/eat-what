# EatWhat — Decisions Record (`Q1`–`Q18`)

All 18 product and architecture decisions across Stages 2–9 are **confirmed and locked** before Stage 2 begins.

| ID | Stage | Confirmed Decision |
|---|---|---|
| `Q1` | Stage 2 | Single `pantry_stocks` balance per `(user, ingredient, unit)` with optional `low_stock_threshold` and optional `expires_on`. |
| `Q2` | Stage 2 | **Include** lightweight `pantry_locations` in v1 (seeded defaults: `Fridge`, `Freezer`, `Dry Pantry`). |
| `Q3` | Stage 2 | **Both** `recipe_categories` and `recipe_tags`. |
| `Q4` | Stage 2 | Seeded system reference units **plus user-created custom units** (`units.user_id` nullable). |
| `Q5` | Stage 2 | Shared read-only global seeded ingredient catalog (`user_id = null`, full `ar`+`en`) + user custom ingredients; active locale required on user forms, secondary locale optional with display fallback. |
| `Q6` | Stage 2 | `is_active` / `archived_at` + `deleted_at` soft-delete tombstones; restrict hard deletes on records referenced by `inventory_transactions`. |
| `Q7` | Stage 2 | Generic same-dimension `unit_conversions` **plus optional ingredient-specific density conversions** (`ingredient_unit_conversions`, e.g., `1 cup flour = 120 g`). |
| `Q8` | Stage 3 | **Full offline editing** for Pantry stock mutations, Shopping list check-off/manual-add, **Recipes, and Meal Plans** (with version-conflict resolution UI in Stage 8); Quick JSON Import stays online-only. |
| `Q9` | Stage 4 | Block negative stock on `consume`/`waste` (use explicit `adjustment` for corrections); show `0` as Out of stock and `< low_stock_threshold` as Low stock. |
| `Q10` | Stage 4 | Searchable ingredient picker with inline quick-create **plus** a dedicated Ingredients management page/tab to edit/deactivate custom ingredients. |
| `Q11` | Stage 5 | **Include** private `local`-disk recipe image uploads in v1 (max 2 MB JPEG/PNG/WebP served through an authorized controller route). |
| `Q12` | Stage 5 | Include `prep_time_minutes`, `cook_time_minutes`, optional `source_url`, **and optional `difficulty` (`easy`/`medium`/`hard`)**. |
| `Q13a` | Stage 5 | **Automatically create** missing ingredients during Quick JSON Import without asking. |
| `Q13b` | Stage 5 | Skip when `checksum` is unchanged; **require explicit overwrite confirmation** when `checksum` changed for an existing `import_external_key`. |
| `Q14a` | Stage 6 | Named date-range `meal_plans` (auto-loading the active week). |
| `Q14b` | Stage 6 | Locale-aware week start (`Saturday` for `ar`, `Monday` for `en`). |
| `Q14c` | Stage 6 | Multiple recipes allowed per day + `MealSlot`. |
| `Q15` | Stage 6 | Default `deduct_pantry_stock: true` (toggleable), `DECIMAL(14,4)` persisted with clean display rounding, explicit **"Add purchased items to Pantry"** confirmation (never automatic on check-off). |
| `Q16` | Stage 7 | Optional explicit **"Record consumed ingredients in Pantry"** confirmation at the end (never automatic) + visual banner, muteable chime, and mobile vibration for timers. |
| `Q17` | Stage 8 | Use `workbox-build` (`injectManifest`) + `workbox-window` fallback if `vite-plugin-pwa` conflicts with `vite-plus 1.4.0`; keep `/ui-showcase` strictly non-production-only (`!app()->isProduction()`). |
| `Q18` | Stage 9 | **MySQL 8.4** in all real environments (`local`, `CI`, `production`); **SQLite `:memory:`** for automated tests. |
