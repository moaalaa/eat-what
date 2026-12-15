# Phase 05 — Meal Planning and Shopping Lists

**Goal:** Turn recipes and pantry stock into a practical plan for what to cook and what to buy.

## Scope

- [ ] Create and edit meal plans for the chosen planning period.
- [ ] Add recipes to a day/meal slot.
- [ ] Set planned servings independently from the recipe's base servings.
- [ ] Generate shopping-list items from planned recipes.
- [ ] Compare required quantities with available pantry stock where units are compatible.
- [ ] Deduct available stock from shopping needs without mutating pantry inventory.
- [ ] Merge equivalent shopping items safely.
- [ ] Allow manual shopping-list items.
- [ ] Mark items as purchased and retain useful list state.
- [ ] Add tests for scaling, aggregation, unit compatibility, and stock coverage.

## Business rules

- Planned servings must not mutate the saved recipe.
- Shopping calculations must preserve units and rounding rules.
- If units cannot be converted, keep items separate or ask for user input; never guess.
- Generating a list repeatedly must not multiply the same planned requirement.
- Purchasing an item should not automatically change pantry stock unless the user explicitly confirms a stock-in action.

## Offline behavior

- [ ] Cache the active meal plan and shopping list.
- [ ] Allow viewing and checking off shopping items offline.
- [ ] Queue supported plan/list edits for synchronization.
- [ ] Handle concurrent updates without silently losing checked/purchased state.

## Acceptance criteria

- [ ] The user can plan recipes and servings.
- [ ] Shopping needs are calculated from planned recipes.
- [ ] Pantry availability is accounted for when compatible.
- [ ] Duplicate generation does not duplicate list quantities.
- [ ] The active list remains usable offline and pending changes synchronize safely.
