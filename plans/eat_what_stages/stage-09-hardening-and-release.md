# Stage 9 — Hardening & Release

- **Status:** Pending
- **User Accepted:** No

## Objective

Complete security, privacy, performance, accessibility, responsive, backup/restore, deployment, and end-to-end quality hardening so EatWhat v1.0.0 is dependable and ready for real daily use, with honest documentation of offline boundaries and known limitations.

## Dependencies

- Stage 8 accepted (`User Accepted: Yes`).
- Target production HTTPS hosting details and MySQL 8.4+ environment assumptions confirmed.

## Scope & Deliverables

- **Security, privacy & rate-limiting audit:**
  - Audit every route, Form Request, Controller, and Policy for authentication, ownership authorization, mass-assignment safety (`#[Fillable]`), CSRF protection, XSS safety (especially imported JSON strings rendered in Vue), and session hardening (`HttpOnly`, `Secure` in prod, `SameSite`, session regeneration).
  - Verify `Cache-Control: no-store, private` on all authenticated routes and confirm zero private data enters service-worker or shared HTTP caches.
  - Review upload validation, private disk access, and cleanup rules if `EW-06` enabled recipe images.
  - Add named rate limiters (`RateLimiter::for(...)`) on auth routes, JSON recipe import, and sync batch endpoints.
- **Database index & query performance audit:**
  - Seed realistic high-volume dataset (hundreds of ingredients, pantry items, transactions, recipes, meal plan entries, shopping items).
  - Inspect key routes (`Pantry/Index`, `Recipes/Index`, `Recipes/Show`, `MealPlans/Show`, `ShoppingLists/Show`, `Sync`) with Laravel Debugbar to eliminate N+1 queries, duplicate queries, and missing indexes; verify `EXPLAIN` plans on MySQL 8.4+.
- **Accessibility, RTL, responsive & UI-craft audit:**
  - Audit primary screens on desktop (`1280px+`) and mobile (`375px–430px`) in both `en` (LTR) and `ar` (RTL).
  - Verify WCAG AA contrast, keyboard navigation, focus management, ARIA labels, screen-reader announcements for online/offline/timer states, 48px touch targets, and `.ai/guidelines/ui-design.md` checklist (surfaces before borders, horizontal-only table lines, honest empty/loading/offline/pending/error states).
- **Operations, backup/restore & release documentation:**
  - Create `docs/deployment_and_operations.md`: production `.env` checklist, HTTPS/TLS requirements (for service workers & Wake Lock), MySQL 8.4+ deployment & migration strategy (`DB::prohibitDestructiveCommands` acknowledged), cron/log notes, and verified **backup & restore procedure** for MySQL database + private uploaded files (if `EW-06` enabled).
  - Create `docs/release_checklist.md`: pre-release verification table, honest offline limitations (what works offline vs online-only, browser storage eviction caveat, timers require app open/resumed), and explicitly deferred post-v1 roadmap items.
  - Perform a clean backup-and-restore drill into a disposable MySQL database and verify row counts + integrity.
  - Perform a clean install + fresh migration (`php artisan migrate:fresh --seed`) + production build drill.
  - Update `CHANGELOG.md` for `v1.0.0` (and add `Changed in v1.0.0:` notes to relevant `docs/*.md` files only where behavior changed).

## Out of Scope

- Post-v1 features: multi-user household collaboration, barcode scanning and external product catalogs, nutrition/medical recommendations, AI-generated recipes, complex ingredient substitutions, native mobile applications, real-time collaboration, and push notifications.

## Verification & Pest Tests

- **Pest feature tests** (`tests/Feature/HardeningAndSecurityTest.php`): rate-limit 429 enforcement on auth/import/sync, cross-user IDOR sweep across every resource endpoint, `Cache-Control: no-store, private` sweep, XSS-escaped JSON import rendering, archived/inactive visibility checks, and upload security (if `EW-06` enabled).
- **Full automated suites:**
  - `composer ci:check` (includes `vp check`, `vue-tsc --noEmit`, `rector:check`, `lint:check`, `phpstan analyse`, full Pest suite).
  - Full Vitest suite.
  - Full Playwright suite (all 13 critical journeys from `plans/README.md` §9 including desktop, mobile viewport, Light/Dark/System, RTL smoke, and offline E2E scenarios) against production build.
- **Confirmed DB workflow (`Q18`):** **MySQL 8.4** in all real environments (`local`, `CI`, `production`); **SQLite `:memory:`** for automated tests.
- **Manual / operational drills:** MySQL backup + restore verification, clean install + fresh migration check, production build + CI green on default branch.
- **Docs:** `docs/deployment_and_operations.md`, `docs/release_checklist.md`, `CHANGELOG.md` (`v1.0.0`).

## Exit Criteria

- Zero known data-loss issues in offline synchronization and zero duplicate inventory transactions after retries.
- Zero private data exposed through shared HTTP caches or service-worker Cache Storage.
- Rate limits, authorization policies, N+1 audit, accessibility/RTL/responsive checks, and backup/restore drill all pass.
- Production build, CI, Pest, Vitest, and Playwright suites are all green.
- Offline limitations are documented honestly in `docs/release_checklist.md`.
- User reviews and signs off `v1.0.0` (`User Accepted: Yes`).
