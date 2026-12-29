# Changelog

All notable changes to EatWhat will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-30

### Added

- Stage 0 codebase audit and architecture freeze under `plans/eat_what_stages/`.
- Stage 1 foundation: EatWhat forest-green/warm-orange semantic design tokens (`resources/css/app.css`), Light/Dark/System theme switching with FOUC prevention, bowl-and-leaf logo mark, `en`/`ar` localization with RTL/LTR switching, shadcn-vue primitive library, non-production `/ui-showcase` review page, responsive App Shell (`AppLayout.vue` / `AuthLayout.vue`), minimal session authentication (register, login, logout, password reset), authenticated Overview at `/` and guest Welcome, `/settings` page, Vitest (`vp test`) and Playwright E2E smoke test tooling, MySQL 8.4+ CI workflow, and local setup / feature documentation.

### Fixed

- Aligned `pint.json` `control_structure_braces` with `AGENTS.md` PHP rules.
- Removed stale `IdeHelperUser` mixin reference causing PHPStan level 7 failure on `App\Models\User`.
- Added bilingual `lang/en` and `lang/ar` language files (fixing Rector's missing `lang/` path).
- Fixed broken phase roadmap links in root `README.md`.
