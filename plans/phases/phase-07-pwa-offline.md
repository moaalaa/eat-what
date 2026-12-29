# Phase 07 — PWA and Offline-First Workflows

**Goal:** Complete and verify the installable PWA experience and reliable offline synchronization across the core product.

This phase consolidates the offline foundation introduced in earlier phases. It must not be the first time we think about offline data: every earlier phase should already have delivered its own offline slice.

## Scope

- [ ] Configure the web app manifest, icons, theme colors, and install metadata.
- [ ] Configure the service worker and Workbox caching rules.
- [ ] Cache the application shell and versioned static assets.
- [ ] Define explicit offline caching for selected recipe, pantry, meal-plan, and shopping data.
- [ ] Implement Dexie schema/version management and IndexedDB migrations.
- [ ] Implement a synchronization queue with retry/backoff.
- [ ] Add stable operation IDs and server-side idempotency for supported writes.
- [ ] Define conflict handling per entity/operation type.
- [ ] Add a visible connection state and pending-sync indicator.
- [ ] Add manual retry and useful error details for failed synchronization.
- [ ] Handle service-worker updates without unexpectedly discarding user work.
- [ ] Handle logout/account changes safely and clear user-specific local data.
- [ ] Verify browser storage quota and recovery behavior.

## Synchronization rules

- The server remains authoritative after successful synchronization.
- A local operation must be retained until the server confirms it.
- Retries must not duplicate inventory transactions or other writes.
- Conflicts must be surfaced or resolved by documented deterministic rules.
- Do not use last-write-wins globally; it can destroy meaningful user actions.
- Do not cache private authenticated HTML/API responses indiscriminately.
- Treat browser storage as persistent-but-evictable, not as a guaranteed backup.

## Required offline scenarios

- [ ] First visit online, then disconnect and reopen the app.
- [ ] Open a previously saved recipe offline.
- [ ] Complete cooking mode and use timers offline.
- [ ] View pantry stock offline.
- [ ] Record a supported pantry change offline, reconnect, and verify one transaction only.
- [ ] View and update the active shopping list offline.
- [ ] Refresh the page while offline and verify pending changes remain.
- [ ] Simulate a failed sync, retry, and verify no data loss.
- [ ] Update the app/service worker while local changes are pending.
- [ ] Sign out and verify private local data is not exposed to another session.

## Acceptance criteria

- [ ] The app can be installed as a PWA on supported browsers.
- [ ] The app shell loads offline after a successful online visit.
- [ ] The documented core workflows remain usable offline.
- [ ] Pending changes survive refresh and browser restart.
- [ ] Synchronization is retry-safe and does not duplicate writes.
- [ ] Conflicts and failures are visible and recoverable.
- [ ] Automated Playwright coverage includes offline and reconnect scenarios.
