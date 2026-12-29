# Phase 04 — Recipes and Quick Import

**Goal:** Make recipes easy to create, organize, browse, and import in bulk or from a structured JSON payload.

## Scope

- [ ] Create, edit, view, archive, and search recipes.
- [ ] Manage recipe ingredients with quantities and units.
- [ ] Manage ordered preparation steps.
- [ ] Store base serving count and preparation/cooking metadata where useful.
- [ ] Add categories/tags and practical filters.
- [ ] Show ingredient availability based on pantry stock.
- [ ] Add recipe image support only with a clear storage/size strategy.
- [ ] Add a quick JSON import workflow.
- [ ] Provide an example JSON template and document its schema/version.
- [ ] Validate imports before writing anything.
- [ ] Return useful row/field-level validation errors.
- [ ] Make imports safe to retry and prevent accidental duplicate creation.
- [ ] Add Pest tests for normal CRUD and import edge cases.

## Import contract

- Use a documented, versioned JSON format.
- Validate the complete payload before persisting.
- Resolve ingredients by stable identifiers or an explicit matching strategy; do not silently create near-duplicate ingredients.
- Treat imported content as untrusted input.
- Use the same domain rules as manual recipe creation.
- Report created, updated, skipped, and rejected records clearly.
- Keep import idempotency explicit; a repeated request must not create duplicates.

## Offline behavior

- [ ] Cache recipe details and required ingredient reference data.
- [ ] Allow browsing previously cached recipes offline.
- [ ] Keep offline edits/imports clearly marked as pending if supported.
- [ ] Do not claim the full JSON import workflow works offline until it is tested end to end.

## Acceptance criteria

- [ ] Recipes can be created and edited with valid ingredient quantities and ordered steps.
- [ ] Ingredient availability is shown without changing the saved recipe.
- [ ] A valid JSON payload imports successfully.
- [ ] Invalid payloads produce actionable errors and no partial unintended writes.
- [ ] Repeating an import does not create duplicates.
- [ ] Cached recipes can be opened offline.
