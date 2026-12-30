# Stage 3 — Offline Data Foundation

- **Status:** Pending
- **User Accepted:** No

## Objective

Establish the reusable offline persistence and retry-safe synchronization foundation before building individual feature workflows. Install Dexie, build a user-scoped typed IndexedDB schema, implement a durable client-side operation queue with stable UUID operation IDs and honest lifecycle states, ship the server-side `IdempotentOperationService` backed by `client_operations`, clear user-scoped local data safely on logout, and add an honest online/offline + pending-sync indicator to `AppLayout.vue`.

## Dependencies

- Stage 2 accepted (`User Accepted: Yes`).
- `client_operations` table and model from Stage 2 available.

## Scope & Deliverables

- **Package installation:**
  - Install `dexie` in `package.json` (`EW-04`).
- **Typed IndexedDB layer (`resources/js/offline/`):**
  - `db.ts`: user-scoped Dexie database named per user ID (e.g. `eatwhat_u_<userId>`) with versioned schema stores for `meta`, `units`, `ingredients`, `pantryLocations`, `pantryItems`, `inventoryTransactions`, `recipes`, `mealPlans`, `shoppingLists`, `shoppingListItems`, `timers`, and `pendingOperations`.
  - Clean database close + delete utility `clearUserOfflineData(userId)` invoked automatically on logout and when switching authenticated accounts.
  - `operationQueue.ts`: enqueue, claim, mark `syncing`, mark `synced`, mark `failed` (preserving error details + attempt count + next-retry timestamp), mark `conflict`, list pending/failed operations, and manual retry trigger. Every queued operation gets a client-generated UUIDv7/v4 `clientOperationId` that stays unchanged across retries.
  - `types.ts`: shared strict TypeScript interfaces for cached snapshots, queued operations, sync outcomes, and conflict records.
- **Composables (`resources/js/composables/`):**
  - `useOnlineStatus.ts`: reactive online/offline state combining browser `online`/`offline` events and failed/succeeded network probes (never assumes `navigator.onLine === true` guarantees server reachability).
  - `useSyncEngine.ts`: sequential queue processor (pluggable handler registry per `entityType`/`operationType` so Stages 4–6 register their handlers cleanly), exponential backoff, automatic resume on reconnect/visibility change, safe concurrency guard (single active flush via in-memory lock).
- **Server-side idempotency contract (`app/Services/` & HTTP endpoint):**
  - `IdempotentOperationService`: wraps mutation execution inside a DB transaction; checks `client_operations` by `id = client_operation_id` + `user_id` + `payload_hash`. Returns cached `result_snapshot` on exact replay (preventing duplicate execution), rejects mismatched `payload_hash` with HTTP 409 Conflict, and rejects cross-user UUID collision with HTTP 409/403.
  - Sync batch/dispatch endpoint (Inertia/JSON web-session authenticated, CSRF-protected) routing registered operation types through `IdempotentOperationService`.
  - `Cache-Control: no-store, private` middleware helper prepared for private JSON/Inertia sync endpoints.
- **Honest UI status indicator (`.ai/guidelines/ui-design.md`):**
  - `resources/js/components/offline/SyncStatusIndicator.vue` mounted in `AppLayout.vue`: displays exact honest state (`Online`, `Offline`, `Syncing N`, `N pending`, `N failed`, `N conflict`) with a slide-over/popover listing pending/failed items and manual **Retry** action. Never fabricates progress percentages or shows unconfirmed writes as synced.
- **Logout safety wiring:**
  - Trigger `clearUserOfflineData(currentUserId)` in the logout flow before/alongside session termination (and detect user-ID mismatch on app boot to wipe stale prior-user DBs).
- **Docs:** `docs/offline_data_foundation.md` + `CHANGELOG.md` update.
- **Confirmed offline write scope (`Q8`):** Support offline write queueing for **Pantry stock mutations, Shopping list check-off/manual-add, Recipes, and Meal Plans** (with version-conflict resolution UI in Stage 8); Quick JSON Import stays online-only.

## Out of Scope

- Feature-specific UI screens or sync handlers for pantry, recipes, meal plans, shopping lists, or cooking mode (Stages 4–7).
- Web App Manifest, Workbox service worker, and precaching of the app shell (Stage 8).
- Full Playwright 10-scenario offline suite (Stage 8).

## Verification & Pest Tests

- **Pest feature & unit tests** (`tests/Feature/OfflineDataFoundationTest.php`, `tests/Unit/IdempotentOperationServiceTest.php`): first execution stores `client_operations` row and returns result; duplicate retry with same `client_operation_id` and `payload_hash` replays cached snapshot without re-running callback; same ID with different payload returns 409; cross-user reuse denied; unauthenticated sync request rejected; `Cache-Control: no-store, private` header asserted on sync responses.
- **Vitest tests** (`resources/js/offline/__tests__/`): Dexie schema init & user scoping, `clearUserOfflineData` removes only target user DB, operation queue preserves pending/failed items across simulated reload, stable `clientOperationId` across retries, `useSyncEngine` sequential processing & backoff & conflict preservation, `SyncStatusIndicator.vue` renders honest counts/states.
- **Quality gates:** `vendor/bin/pint --dirty --format agent`, `vendor/bin/phpstan analyse`, `vendor/bin/rector process --dry-run`, `npm run check`, `npm run types:check`, and full Pest + Vitest runs.
- **Docs:** `docs/offline_data_foundation.md`.

## Exit Criteria

- Server `IdempotentOperationService` prevents duplicate execution and payload tampering on retries.
- Dexie stores are isolated per authenticated user and wiped cleanly on logout/account switch.
- `SyncStatusIndicator.vue` truthfully reports online/offline, pending, failed, and conflict states.
- All Stage 3 Pest and Vitest tests pass with zero regressions.
- User reviews and replies `Accepted` / `Yes`.
