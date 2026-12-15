# EatWhat — Development Roadmap

This folder contains the implementation plan. The phase files are the working source of truth for scope, order, and acceptance criteria.

## Phase order

| Phase | Scope | Exit condition |
|---|---|---|
| 01 | Project foundation | Laravel, Vue, Inertia, UI system, quality tools, and CI baseline work |
| 02 | Core domain | Main entities, relationships, migrations, and domain rules are implemented |
| 03 | Pantry and inventory | Stock can be tracked and changed through auditable transactions |
| 04 | Recipes and import | Recipes can be managed and imported through validated JSON |
| 05 | Meal planning and shopping | Planned meals produce a useful, deduplicated shopping list |
| 06 | Cooking mode | A recipe can be followed step by step with serving scaling and timers |
| 07 | PWA and offline | Core read and write workflows work offline and synchronize safely |
| 08 | Hardening and release | Security, accessibility, performance, backup, and release checks pass |

## How to work a phase

- Work on one phase at a time.
- Check off tasks only after implementation and verification.
- If implementation reveals a missing requirement, update the relevant phase document before expanding scope.
- Record important decisions and schema changes in the relevant documentation.
- A phase is complete only when its acceptance criteria pass; code existing is not enough.
- Do not start the next phase while a blocking acceptance criterion remains unresolved.

## Cross-cutting decisions

### Application architecture

- Laravel owns persistence, validation, authorization, and business rules.
- Vue + TypeScript owns interactive UI state and offline-capable client workflows.
- Inertia connects the Laravel application and Vue pages; do not introduce a separate API layer without a concrete need.
- Use Form Requests / Actions / existing project conventions where they fit. Avoid creating service layers just for the sake of abstraction.

### PHP quality standards

- Use PHPStan for static analysis. Keep its configuration committed and run it locally and in CI.
- Start with a realistic baseline for the existing codebase, then raise strictness deliberately as the project grows. Do not use a permanently ignored baseline to hide newly introduced issues.
- Use Laravel-aware PHPStan extensions when compatible with the selected Laravel/PHP versions.
- Use Rector for explicit, reviewable refactoring and supported automated upgrades.
- Keep Rector configuration committed; run it in dry-run/diff mode in CI so CI reports changes rather than modifying files.
- Do not run broad Rector transformations blindly. Review diffs and run the relevant test suite after applying changes.
- PHPStan and Rector complement each other: PHPStan analyzes code; Rector proposes/applies transformations.

### Offline strategy

Offline support is a first-class requirement, not a final polish item.

- Establish the PWA and client persistence boundaries early, then expand offline behavior incrementally.
- Use IndexedDB (Dexie) for structured local data and a service worker for the app shell and explicitly selected static assets.
- Keep the server database authoritative after synchronization.
- Use stable client-generated operation IDs for retry-safe writes.
- Define conflict behavior per data type. Never blindly overwrite newer server data.
- Do not cache authenticated/private responses in a way that can leak data across users or sessions.
- Show online/offline and pending-sync state to the user.
- The app must remain useful without a connection; do not promise every screen or operation works offline.

### Data and domain rules

- Inventory changes must be represented as transactions rather than silently replacing a quantity.
- Recipe ingredient quantities must support serving scaling without mutating the saved base recipe.
- Imported JSON must be validated and versioned; imports must not bypass normal domain rules.
- Shopping-list quantities should account for available pantry stock where the user chooses that behavior.

### Quality

- Pest for Laravel/backend tests.
- PHPStan for PHP static analysis.
- Rector for controlled PHP refactoring and upgrade automation.
- Vitest for Vue unit/component tests.
- Playwright for critical end-to-end and offline scenarios.
- Run relevant checks locally and in CI; test important user flows, not only individual methods.
