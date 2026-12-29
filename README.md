# EatWhat

A personal kitchen and meal-planning app for managing pantry stock, recipes, shopping, and cooking.

## Technology decisions

- **Backend:** Laravel 13, PHP 8.4+
- **Database:** MySQL 8.4+
- **Frontend:** Vue 3 + TypeScript + Inertia
- **UI:** Tailwind CSS 4 + shadcn-vue
- **PWA:** Vite PWA / Workbox
- **Offline data:** IndexedDB through Dexie
- **PHP quality:** PHPStan and Rector
- **Testing:** Pest, Vitest, and Playwright

Vue is the chosen frontend because EatWhat needs a genuinely useful offline experience: cached recipes, pantry data, shopping lists, and cooking mode must remain usable when the connection drops. Livewire can support offline workflows, but the amount of client-side state and synchronization required here would lead to more custom JavaScript and tighter coupling. Vue gives us a clearer place to own that client-side behavior.

## Project roadmap

Implementation is split into small, verifiable phases. Each phase has its own acceptance criteria and should be completed before moving to the next.

- [Phase 01 — Foundation](plans/phases/phase-01-foundation.md)
- [Phase 02 — Core domain and data model](plans/phases/phase-02-core-domain.md)
- [Phase 03 — Pantry and inventory](plans/phases/phase-03-pantry-inventory.md)
- [Phase 04 — Recipes and import](plans/phases/phase-04-recipes-import.md)
- [Phase 05 — Meal planning and shopping](plans/phases/phase-05-meal-planning-shopping.md)
- [Phase 06 — Cooking mode](plans/phases/phase-06-cooking-mode.md)
- [Phase 07 — PWA and offline-first workflows](plans/phases/phase-07-pwa-offline.md)
- [Phase 08 — Hardening and release](plans/phases/phase-08-hardening-release.md)

## Working rules

1. Inspect the existing code and documentation before changing anything.
2. Prefer small patches that fit existing conventions; do not rebuild working pieces without a reason.
3. Keep business rules on the Laravel side and interactive/offline state in Vue.
4. Do not claim a workflow is offline-capable until it has been tested with the network disabled.
5. Keep synchronization explicit and recoverable. Never silently discard local user changes.
6. Use PHPStan to catch static issues and Rector for controlled, reviewable automated refactoring.
7. Avoid premature abstractions and optional infrastructure. Redis is not required for the initial release.

See [plans/README.md](plans/README.md) for the product plan, UX contract, schema proposal, screen inventory, testing strategy, and cross-phase rules, and [plans/eat_what_stages/README.md](plans/eat_what_stages/README.md) for the active gated stage tracker.
