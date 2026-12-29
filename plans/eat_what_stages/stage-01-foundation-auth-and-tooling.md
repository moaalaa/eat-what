# Stage 1 — Foundation, Auth, Design System & Tooling

- **Status:** Accepted
- **User Accepted:** Yes

## Objective

Complete the remaining Phase 01 foundation aligned with [plans/README.md](../README.md) §3, §4, §5.1, §5.2, §5.9, §8, and §10: establish `CHANGELOG.md` (`v0.1.0`), reconcile formatting/config/link/PHPStan/Rector baseline issues, replace leftover MixWallet styles with the approved EatWhat visual system (forest green `#166534`, warm orange `#F97316`, warm off-white `#FAFAF5`, designed dark charcoal/green surfaces, bowl-and-leaf mark), ship Light/Dark/System theme switching and `en`/`ar` RTL support, install the full shadcn-vue primitive set + temporary non-production `/ui-showcase` page, build the responsive App Shell (compact desktop left sidebar + mobile top bar & 5-destination bottom nav + skip link), minimal session authentication, authenticated Overview at `/` + guest Welcome, `/settings`, Vitest (`vp test`) + Playwright smoke tests, and MySQL 8.4+ CI.

## Dependencies

- Stage 0 accepted (`User Accepted: Yes`) and open decisions `EW-01`–`EW-12` confirmed.
- PHP 8.4+, Composer 2, Node 22+, and MySQL 8.4+ (`EW-02`) available.

## Scope & Deliverables

- **Version source, cleanup & tooling:**
  - Create `CHANGELOG.md` starting at `v0.1.0` (`EW-01`).
  - Fix broken phase links in root `README.md` (`docs/phases/...` -> `plans/phases/...`), preserving the link to `plans/README.md` and adding `plans/eat_what_stages/README.md`.
  - Set `"control_structure_braces": true` in `pint.json` (`EW-10`).
  - Fix PHPStan level 7 `@mixin IdeHelperUser` error in `app/Models/User.php` and remove `--write-mixin` from `composer.json`.
  - Add `lang/en/{auth,passwords,validation}.php` and `lang/ar/{auth,passwords,validation}.php` (fixes Rector missing `/lang` path and provides bilingual server messages).
  - Delete unused `resources/js/lib/new-york-v4`, `resources/js/actions`, and `resources/js/routes` (`EW-12`).
  - Update `.gitignore` (`/playwright-report`, `/test-results`, `/blob-report`), `.env.example` (MySQL 8.4+ defaults, `APP_NAME=EatWhat`), and `phpunit.xml` (`<env>` instead of `<server>` for `DB_CONNECTION`/`DB_DATABASE` so CI can run MySQL 8.4).
  - Add `signIn(?User $user = null): User` helper in `tests/Pest.php` and refactor `tests/Feature/ExampleTest.php` to `Pest\Laravel\get()`.
  - Update `package.json` (`"test": "vp test run"`, `"test:e2e": "playwright test"`), `composer.json` (include `npm run test` in `ci:check`), and `.github/workflows/tests.yml` (MySQL 8.4 service container + Playwright Chromium smoke test).
- **Design system, Light/Dark/System theme & i18n:**
  - Update `resources/css/app.css` as single theme source (`EW-11`): EatWhat brand + semantic Light/Dark tokens (`@theme inline`), `--sidebar-*` tokens, `color-scheme`, `prefers-reduced-motion`, 44–48px touch targets, subtle 6–8% dividers, remove MixWallet branding, duplicate `@layer base`, and external Google Fonts `@import`.
  - Set `"rtl": true` in `components.json` and install the full Phase 01 shadcn-vue primitive set (`button`, `badge`, `card`, `input`, `textarea`, `select`, `checkbox`, `radio-group`, `toggle-group`, `switch`, `field`, `label`, `dialog`, `alert-dialog`, `sheet`, `dropdown-menu`, `tabs`, `skeleton`, `sonner`, `separator`, `table`, `alert`, `empty`, `spinner`).
  - Create `EatWhatLogo.vue` (bowl-and-leaf mark), `useTheme.ts` (`light` / `dark` / `system` + `matchMedia` + `<meta name="theme-color">` + `localStorage` + FOUC prevention in `app.blade.php`), and `SetLocale` middleware + `LocaleController` + `vue-i18n` `en`/`ar` dictionaries with RTL/LTR switching.
- **App Shell, Auth, Settings & UI Showcase:**
  - `AppLayout.vue` (skip link, desktop compact left sidebar with `Overview`, `Pantry`, `Recipes`, `Meal Planner`, `Shopping List`, bottom `Settings` & account menu; mobile top bar + 5-destination bottom nav with safe-area insets; sync-status slot; global `<Toaster />`).
  - `AuthLayout.vue` (centered kitchen card, EatWhat logo, theme/language toggles, flash `Alert`).
  - Minimal built-in session auth (`EW-03`): Register, Login (`throttle:login`), Logout, Forgot/Reset Password (`throttle:password-reset`).
  - `HomeController`: `/` renders `Dashboard.vue` (authenticated Overview per §5.2, zero fabricated metrics) or `Welcome.vue` (guest landing answering the 4 kitchen questions from §1).
  - `SettingsController` + `Settings.vue` (§5.9): Theme, Language, Profile update, Password update, Sign out confirmation (`AlertDialog`), Offline & Storage notice, About (`v0.1.0`).
  - Temporary non-production `UiShowcase.vue` at `/ui-showcase` demonstrating every installed primitive in Light/Dark & LTR/RTL.
- **Frontend & E2E test runners:**
  - Install `@vue/test-utils`, `happy-dom`, `@playwright/test` (`vitest 5.0.5` is already bundled inside `vite-plus 1.4.0`), configure `vite.config.ts` (`resolve.alias`, `test`, ignore patterns) and `playwright.config.ts`.
- **Docs:** `docs/local_setup.md` and `docs/foundation_and_authentication.md` (`Version added: v0.1.0`).

## Out of Scope

- EatWhat domain tables, enums, models, or feature screens (pantry, recipes, meal plans, shopping, cooking mode).
- Dexie/IndexedDB client persistence, sync engine, service worker, or PWA manifest (Stages 3 & 8).
- Fortify, 2FA, OAuth, or Redis/queues.

## Verification & Pest Tests

- **Pest feature tests** (`tests/Feature/FoundationAndAuthenticationTest.php`): guest `/` (`Welcome`), auth `/` (`Dashboard`), `/ui-showcase`, register, login + session regeneration + 429 throttle, logout, forgot/reset password, `/settings` profile & password updates, `POST /locale` `ar`/`rtl` persistence + validation, zero `$this->` calls using `Pest\Laravel` imports and `signIn()`.
- **Vitest (`vp test run`):** `i18n.test.ts` and `useTheme.test.ts`.
- **Playwright (`npm run test:e2e`):** `/` + `/ui-showcase` zero console errors & interactive controls, register -> `/` Overview -> `/settings`, Light/Dark/System reload persistence, Arabic `dir="rtl"` reload persistence, mobile `375x812` bottom nav & zero horizontal overflow, sign out.
- **Quality gates:** `composer ci:check` (`npm run check`, `npm run types:check`, `npm run test`, `rector:check`, `lint:check`, PHPStan level 7, Pest), `npm run build`, and `npm run test:e2e`.
- **Docs:** `docs/local_setup.md`, `docs/foundation_and_authentication.md`, and `CHANGELOG.md`.

## Exit Criteria

- Theme, Light/Dark/System switching, temporary `/ui-showcase` page, responsive app shell, auth, Overview `/`, and `/settings` work end to end.
- All Stage 1 Pest, Vitest, Playwright smoke, PHPStan, Rector dry-run, Pint, `vp check`, `vue-tsc`, and production build checks pass.
- No product-domain code is leaked into Stage 1.
- User reviews and replies `Accepted` / `Yes`.
