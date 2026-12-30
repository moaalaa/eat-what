# Stage 8 — PWA & Offline-First Sync Consolidation

- **Status:** Pending
- **User Accepted:** No

## Objective

Consolidate the incremental offline slices from Stages 3–7 into an installable, production-grade Progressive Web App with strict private-data caching boundaries, versioned Dexie schema migrations, deterministic per-entity conflict handling (never blind global last-write-wins), safe service-worker updates that never discard pending user work, verified logout/account-switch cleanup, storage quota recovery, and automated Playwright E2E coverage across all 10 required offline scenarios.

## Dependencies

- Stage 7 accepted (`User Accepted: Yes`).
- Open decision `EW-04` (`vite-plugin-pwa` vs `workbox-build` `injectManifest` fallback with `vite-plus 1.4.0`) confirmed/tested.
- All feature offline slices from Stages 3–7 implemented.

## Scope & Deliverables

- **Web App Manifest & install metadata:**
  - `manifest.webmanifest` (name `EatWhat`, short_name, `ar`/`en` metadata, `start_url`, `display: standalone`, theme/background colors matching EatWhat olive kitchen tokens, maskable + standard PNG icons `192x192` / `512x512` / `apple-touch-icon`).
  - Optional non-intrusive install prompt button when `beforeinstallprompt` fires.
- **Service Worker & Workbox caching (`EW-04`):**
  - Integrate `vite-plugin-pwa` (preferred if compatible with `vite-plus 1.4.0`); otherwise fall back directly to `workbox-build` (`injectManifest`) + `workbox-window`.
  - Precache **only** the app shell and versioned static Vite assets (JS/CSS/bundled Bunny fonts/icons/manifest).
  - **Strict privacy boundary:** explicitly exclude authenticated HTML, Inertia JSON responses, `/sync`, `/pantry`, `/recipes`, `/meal-plans`, `/shopping-lists`, and private images from service-worker runtime caches and shared HTTP caches. Enforce `Cache-Control: no-store, private` headers on private authenticated responses.
  - Safe SW update UX: prompt user **"Update available — reload when ready"**; block forced reloads while `pendingOperations > 0` or show clear warning guaranteeing pending IndexedDB operations remain preserved across updates.
- **Consolidated Dexie schema migrations & sync engine hardening:**
  - Documented Dexie versioned migration tests upgrading from Stage 3 schema to current schema without losing cached or pending data.
  - Retry/backoff tuning (`exponential backoff + jitter`, network vs 4xx vs 5xx classification, max retry visibility with manual **Retry** and inspectable error detail).
  - **Deterministic per-entity conflict rules (zero global LWW):**
    - `pantry_items` / `inventory_transactions`: append-only ledger replay via `client_operation_id` (server recomputes authoritative running balance).
    - `shopping_list_items`: field-level deterministic merge preserving concurrent `is_purchased` updates and manual items.
    - `recipes` / `meal_plans`: optimistic `version` check surfacing a clear conflict resolution sheet (Keep Local Copy / Accept Server Version / Review Diff) instead of silent overwrite.
- **Account safety, Settings Offline & Storage UI, & storage quota recovery:**
  - Wire the full `/settings` Offline & Storage panel (`plans/README.md` §5.9): connection state, pending operations, last successful sync, manual retry, and safe clear-local-cache action warning whether pending changes will be lost.
  - Verify logout and account switching purge 100% of prior user's IndexedDB records, timers, and in-memory stores.
  - Storage estimation banner via `navigator.storage.estimate()` + `navigator.storage.persist()` request (progressive enhancement), graceful quota-exceeded recovery UI allowing users to clear cached recipes without deleting pending unsynced operations, and honest messaging that browser storage is evictable (not a guaranteed backup).
- **Automated Playwright E2E offline suite (`tests/e2e/offline.spec.ts`):**
  Cover all **10 required offline scenarios** from `plans/phases/phase-07-pwa-offline.md` plus the offline journey checks in `plans/README.md` §9:
  1. First visit online, disconnect, and reopen the app shell.
  2. Open a previously saved recipe offline.
  3. Complete cooking mode and use timers offline.
  4. View cached pantry stock offline.
  5. Record a supported pantry change offline, reconnect, and verify **exactly one** server transaction.
  6. View and update (check off + add item) the active shopping list offline and sync cleanly.
  7. Refresh the page while offline and verify pending changes remain.
  8. Simulate a failed sync, manually retry, and verify zero data loss.
  9. Update the app / service worker while local changes are pending and verify zero data loss.
  10. Sign out (and sign in as another user) and verify private local data is not exposed.
- **Confirmed PWA & showcase rules (`Q17`, `Q8`):** Use `workbox-build` (`injectManifest`) + `workbox-window` fallback if `vite-plugin-pwa` conflicts with `vite-plus 1.4.0`; keep `/ui-showcase` strictly non-production-only (`!app()->isProduction()`); include full version-conflict resolution UI for offline Recipe and Meal Plan edits.
- **Docs:** `docs/pwa_and_offline_sync.md` (including explicit cache allowlist/denylist, conflict matrix, and honest offline limitations) + `CHANGELOG.md` update.

## Out of Scope

- Production deployment runbook, MySQL backup/restore testing, full security/a11y/performance release audit (Stage 9).
- Background Push Notifications or Periodic Background Sync (post-v1; browser-support dependent).

## Verification & Pest Tests

- **Pest feature tests** (`tests/Feature/PwaAndOfflineSyncTest.php`): `Cache-Control: no-store, private` headers asserted across authenticated pages and sync/data endpoints; server-side conflict responses (409) for stale `version` updates; `inventory_transactions` idempotent replay under concurrent/repeated sync payloads; shopping item purchased-state merge endpoint rules.
- **Vitest tests:** Dexie migration upgrade test (preserving pending ops), backoff & error classification, per-entity conflict handler unit tests, quota-exceeded cleanup protects pending queue, SW update banner respects pending ops.
- **Playwright E2E:** all 10 offline scenarios pass deterministically against production build (`npm run build`), plus manifest/SW registration check.
- **Quality gates:** `vendor/bin/pint --dirty --format agent`, `vendor/bin/phpstan analyse`, `vendor/bin/rector process --dry-run`, `npm run check`, `npm run types:check`, and full Pest + Vitest + Playwright suites.
- **Docs:** `docs/pwa_and_offline_sync.md`.

## Exit Criteria

- App is installable as a PWA on supported browsers and loads its shell offline after one online visit.
- Zero private authenticated HTML/JSON responses exist in service-worker Cache Storage.
- All 10 required offline Playwright scenarios pass reliably.
- Pending changes survive reload, browser restart, failed sync, and SW updates with zero duplicate writes.
- Logout/account switching leaves zero private data exposed.
- User reviews and replies `Accepted` / `Yes`.
