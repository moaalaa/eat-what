# Phase 03 — Pantry and Inventory

**Goal:** Let the user know what ingredients are available and maintain reliable stock quantities.

## Scope

- [ ] Build ingredient search and selection.
- [ ] Build pantry/location management if multiple storage locations are in the agreed scope.
- [ ] Build pantry stock list with quantity and unit.
- [ ] Add stock manually.
- [ ] Consume, adjust, and remove stock through explicit inventory transactions.
- [ ] Show low/empty stock states where thresholds are configured.
- [ ] Add filters and sorting useful for everyday kitchen use.
- [ ] Add transaction history for a stock item.
- [ ] Add responsive Vue screens and accessible forms.
- [ ] Add feature tests for stock calculations and transaction behavior.

## Business rules

- A stock quantity is not an ingredient definition.
- Every quantity change must have a reason/type and be traceable.
- Prevent invalid negative quantities unless a deliberate adjustment workflow allows them.
- Use the ingredient's supported units and explicit conversion rules.
- Do not silently convert units when no valid conversion exists.

## Offline behavior

- [ ] Cache the user's pantry and ingredient reference data in IndexedDB.
- [ ] Allow viewing cached pantry data offline.
- [ ] Allow supported stock changes offline by recording pending operations locally.
- [ ] Give each pending operation a stable unique ID so retries do not duplicate transactions.
- [ ] Display pending, synced, and failed states.
- [ ] Preserve the user's pending operation if synchronization fails.

## Acceptance criteria

- [ ] The user can add and view pantry stock.
- [ ] Stock changes create traceable transactions.
- [ ] Quantity calculations are tested, including unit edge cases.
- [ ] Cached pantry data is readable offline.
- [ ] Offline stock changes survive refresh/reopen and synchronize without duplication.
