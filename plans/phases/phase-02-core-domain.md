# Phase 02 — Core Domain and Data Model

**Goal:** Define and implement the smallest coherent data model that supports pantry, recipes, meal planning, and cooking.

## Scope

- [ ] Write down the first-release user workflows before finalizing tables.
- [ ] Define the core entities and relationships.
- [ ] Design migrations, indexes, foreign keys, and deletion behavior.
- [ ] Implement models, casts, factories, and seed data.
- [ ] Define enums/value objects only where they clarify stable domain concepts.
- [ ] Add authorization and validation boundaries.
- [ ] Add domain-focused Pest tests.
- [ ] Document important relationships and invariants.

## Candidate domain areas

The final schema must be derived from the agreed workflows, not copied blindly from this list.

- Ingredients and ingredient units.
- Pantry locations and pantry stock.
- Inventory transactions.
- Recipes, recipe ingredients, and instructions/steps.
- Recipe categories/tags.
- Meal plans and planned recipe servings.
- Shopping lists and shopping-list items.

## Design rules

- Separate an ingredient definition from a quantity of that ingredient in the pantry.
- Store quantities with explicit units; avoid ambiguous free-form quantity strings for calculations.
- Define unit conversion rules deliberately. Do not assume every unit is convertible.
- Recipe base servings and ingredient quantities are the saved source values.
- Use decimal-safe database types for quantities; avoid floating-point persistence for measured amounts.
- Preserve history where it matters, especially inventory changes.
- Keep the schema minimal for the first release; defer nutrition, barcode integrations, multi-user sharing, and complex substitutions unless confirmed as requirements.

## Offline compatibility decisions

- [ ] Identify which records need stable IDs before they are created on the server.
- [ ] Define which fields are safe to edit offline.
- [ ] Identify records that can be referenced by offline-created records.
- [ ] Define deletion/archival behavior so a stale client cannot resurrect deleted records.
- [ ] Keep server validation authoritative even when equivalent client validation exists.

## Acceptance criteria

- [ ] Migrations run from an empty database.
- [ ] Relationships and constraints are covered by tests.
- [ ] Seed data supports realistic manual testing.
- [ ] Domain invariants are documented and tested.
- [ ] The model can support offline-created changes without relying on auto-increment IDs as client references.
