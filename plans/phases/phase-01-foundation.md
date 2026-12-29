# Phase 01 — Project Foundation

**Goal:** Establish the application skeleton and development workflow before building product features.

## Scope

- [ ] Confirm the repository is clean and inspect any existing code before scaffolding.
- [ ] Bootstrap Laravel 13 on PHP 8.4+.
- [ ] Configure MySQL 8.4+ and environment variables.
- [ ] Install and configure Inertia with Vue 3 and TypeScript.
- [ ] Configure Tailwind CSS 4 and shadcn-vue.
- [ ] Establish a consistent Vue page, component, layout, and composable structure.
- [ ] Configure Vite and production asset builds.
- [ ] Add Pest and verify the Laravel test runner.
- [ ] Add PHPStan with Laravel-aware extensions compatible with the chosen versions.
- [ ] Configure PHPStan with a committed config and a practical initial analysis level/baseline.
- [ ] Add Rector and commit its configuration for controlled, reviewable refactoring.
- [ ] Add Vitest for Vue/TypeScript tests.
- [ ] Add Playwright and a minimal browser smoke test.
- [ ] Add formatting, linting, and static checks appropriate to the installed stack.
- [ ] Add a minimal CI workflow for install, build, tests, PHPStan, and Rector dry-run.
- [ ] Document local setup and required environment variables.
- [ ] Document the commands developers should run before committing changes.

## PHP quality tooling

- PHPStan must run without modifying source files.
- Rector CI check must use dry-run/diff mode and must never rewrite files automatically.
- Rector changes are applied deliberately, reviewed, and followed by relevant tests.
- Do not use a broad or permanently stale PHPStan baseline to conceal newly introduced issues.
- Keep tool versions and configuration reproducible through Composer dependencies and committed config files.

## Architecture boundaries

- Laravel remains the source of truth for persisted data and business rules.
- Inertia is the application bridge; do not create a second backend API without a requirement.
- Vue owns interactive state and client-side workflows.
- Keep TypeScript strict enough to catch invalid data shapes.
- Do not introduce Redis, queues, or external services until a feature requires them.

## Offline groundwork

This phase does not implement full offline workflows, but it must avoid decisions that make them difficult later.

- [ ] Confirm the app can be served over HTTPS in production (required for service workers).
- [ ] Keep client-side state out of server-only assumptions where practical.
- [ ] Decide where shared TypeScript types live.
- [ ] Record the planned IndexedDB/Dexie and service-worker approach in the docs.
- [ ] Do not cache authenticated responses yet.

## Acceptance criteria

- [ ] A fresh clone can be installed by following the setup documentation.
- [ ] Laravel serves an Inertia Vue page.
- [ ] Production frontend assets build successfully.
- [ ] Pest, Vitest, and Playwright smoke tests run.
- [ ] PHPStan runs successfully with the committed configuration.
- [ ] Rector dry-run completes successfully and reports no unreviewed changes.
- [ ] CI passes on the default branch.
- [ ] No product-domain implementation is hidden in scaffolding commits.

## Out of scope

- Pantry, recipes, shopping lists, and meal planning.
- Full PWA/offline implementation.
- Authentication customization beyond the minimum required for the app skeleton.
