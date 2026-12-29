# Phase 08 — Hardening and Release

**Goal:** Make the first release dependable, secure, maintainable, and ready for real daily use.

## Scope

- [ ] Review authentication, authorization, validation, and session security.
- [ ] Review file upload validation and storage access if recipe images are enabled.
- [ ] Review all caching rules for private-data leakage.
- [ ] Add rate limits to import and other sensitive endpoints where appropriate.
- [ ] Review database indexes and query performance using realistic data.
- [ ] Check responsive behavior and accessibility of primary workflows.
- [ ] Add useful empty, loading, offline, pending, and error states.
- [ ] Verify backup and restore procedures for the database and uploaded files.
- [ ] Add production environment and deployment documentation.
- [ ] Configure HTTPS and production service-worker behavior.
- [ ] Run the full Pest, Vitest, and Playwright suites.
- [ ] Test a clean deployment and database migration path.
- [ ] Create a release checklist and document known limitations.

## Release checks

- [ ] No known data-loss issue in offline synchronization.
- [ ] No duplicate inventory transactions after retries.
- [ ] No private data is exposed through shared caches or service-worker caches.
- [ ] Database backup can be restored successfully.
- [ ] Core flows work on target desktop and mobile browsers.
- [ ] Production build and CI are green.
- [ ] Offline limitations are documented honestly.

## Out of scope for the first release unless explicitly prioritized

- Multi-user household collaboration.
- Barcode scanning and external product catalogs.
- Nutrition/medical recommendations.
- AI-generated recipes.
- Complex ingredient substitutions.
- Native mobile applications.
- Real-time collaboration and push notifications.
