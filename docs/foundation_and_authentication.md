# Foundation and Authentication

- **Version added:** v0.1.0
- **Status:** active

## Summary

Establishes the EatWhat application foundation: EatWhat forest-green/warm-orange semantic design tokens, Light/Dark/System theme switching without initial flash, English/Arabic localization with RTL/LTR switching, a responsive desktop/mobile app shell, minimal Laravel session authentication (register, login, logout, password reset), an authenticated Overview dashboard at `/`, `/settings` for preferences and account management, a temporary non-production `/ui-showcase` primitive review route, and the full Pest/Vitest/Playwright/PHPStan/Rector CI baseline.

## Input

- **Routes & request payloads:**
  - `GET /` — renders `Dashboard` for authenticated users or `Welcome` for guests.
  - `POST /locale` (`UpdateLocaleRequest`) — `locale`: required string in `['en', 'ar']`.
  - `GET /ui-showcase` — registered only when `!app()->isProduction()`.
  - `POST /register` (`RegisterRequest`) — `name` (required, string, max 255), `email` (required, lowercase email, unique on `users`), `password` (required, confirmed, `Password::defaults()`).
  - `POST /login` (`LoginRequest`, `throttle:login` 5/min per email+IP) — `email` (required, email), `password` (required, string), `remember` (optional boolean).
  - `POST /logout` — authenticated session invalidation.
  - `POST /forgot-password` (`ForgotPasswordRequest`, `throttle:password-reset` 5/min per email+IP) — `email`.
  - `POST /reset-password` (`ResetPasswordRequest`, `throttle:password-reset`) — `token`, `email`, `password` (confirmed, `Password::defaults()`).
  - `GET /dashboard` — authenticated redirect to `/`.
  - `GET /settings` — authenticated settings view.
  - `PATCH /settings/profile` (`UpdateProfileRequest`) — `name`, `email` (unique ignoring current user).
  - `PUT /settings/password` (`UpdatePasswordRequest`) — `current_password` (must match current user), `password` (confirmed, `Password::defaults()`).
- **Client-side preferences:**
  - `localStorage['eatwhat_theme']`: `'light' | 'dark' | 'system'`.
  - Session key `locale` and cookie `eatwhat_locale` (`'en' | 'ar'`).

## Output

- Inertia Vue responses for `Welcome`, `Dashboard`, `Settings`, `UiShowcase` (non-prod), and `Auth/{Login,Register,ForgotPassword,ResetPassword}`.
- Shared Inertia props: `name`, `appVersion` (`'0.1.0'`), `auth.user`, `locale`, `direction` (`'ltr' | 'rtl'`), `flash.status`, `flash.error`.
- Database writes on `users`, `sessions`, and `password_reset_tokens`.
- `Registered` and `PasswordReset` Laravel events and password-reset notification emails.
- Persistent cookie `eatwhat_locale` (1 year).

## Flow

1. Request enters `web` middleware -> `SetLocale` resolves allow-listed locale (`session` -> `cookie` -> `config('app.locale')`) -> `HandleInertiaRequests` shares locale, direction, auth user, appVersion, and flash messages.
2. Root Blade template (`resources/views/app.blade.php`) outputs `lang` and `dir` and executes an inline head script reading `eatwhat_theme` before first paint to apply `.dark`, `color-scheme`, and `<meta name="theme-color">`.
3. `HomeController` returns `Dashboard` when authenticated or `Welcome` for guests.
4. Auth/Settings Form Requests validate and authorize inputs; controllers mutate `User`, fire standard Laravel events, regenerate/invalidate sessions, and return redirects with flash status keys.

## Files

- `app/Http/Middleware/SetLocale.php` - allow-lists and applies `en`/`ar` locale per request.
- `app/Http/Middleware/HandleInertiaRequests.php` - shares `name`, `appVersion`, `auth.user`, `locale`, `direction`, `flash`.
- `app/Http/Controllers/HomeController.php` - serves `Dashboard` (auth) or `Welcome` (guest).
- `app/Http/Controllers/LocaleController.php` - persists session and cookie locale switch.
- `app/Http/Controllers/SettingsController.php` - renders `/settings` and updates profile/password.
- `app/Http/Controllers/Auth/RegisteredUserController.php` - handles registration.
- `app/Http/Controllers/Auth/AuthenticatedSessionController.php` - handles login and logout.
- `app/Http/Controllers/Auth/PasswordResetLinkController.php` - handles reset-link requests.
- `app/Http/Controllers/Auth/NewPasswordController.php` - handles password resets.
- `app/Http/Requests/UpdateLocaleRequest.php` - validates locale selection.
- `app/Http/Requests/Auth/*.php` - validates register, login, forgot-password, reset-password.
- `app/Http/Requests/Settings/*.php` - validates profile and password updates.
- `app/Providers/AppServiceProvider.php` - defines `login` and `password-reset` rate limiters alongside existing production defaults.
- `bootstrap/app.php` - registers `SetLocale` before `HandleInertiaRequests`.
- `routes/web.php` - defines public, guest, auth, and non-production showcase routes.
- `resources/views/app.blade.php` - root HTML shell with RTL `dir`, `theme-color`, and FOUC prevention script.
- `resources/css/app.css` - single EatWhat theme token source (Light/Dark, `@theme inline`, brand green/orange, sidebar tokens, reduced motion).
- `resources/js/app.ts` - initializes theme, `vue-i18n`, document direction sync on Inertia navigation, and `vFocus`.
- `resources/js/composables/useTheme.ts` - Light/Dark/System state, `localStorage`, `matchMedia` listener, `color-scheme`, and `theme-color`.
- `resources/js/i18n/{index.ts,messages/en.ts,messages/ar.ts}` - English and Arabic catalogs and DOM direction helper.
- `resources/js/components/EatWhatLogo.vue` - bowl-and-leaf EatWhat brand mark.
- `resources/js/components/ThemeLocaleControls.vue` - compact reusable theme & language controls.
- `resources/js/layouts/{AppLayout.vue,AuthLayout.vue}` - responsive sidebar/bottom-nav app shell and centered auth shell with `<Toaster />`.
- `resources/js/pages/{Welcome,Dashboard,Settings,UiShowcase}.vue` and `resources/js/pages/Auth/*.vue` - Stage 1 screens.
- `lang/{en,ar}/{auth,passwords,validation}.php` - server-side English and Arabic auth/password/validation messages.
- `CHANGELOG.md` - single version source starting at `0.1.0`.
- `docs/local_setup.md` - fresh clone setup, pre-commit checks, and HTTPS/offline boundary guide.
- `.github/workflows/tests.yml` - MySQL 8.4+ CI running `composer ci:check` and Playwright Chromium smoke tests.

## What it touches

- `users`, `sessions`, and `password_reset_tokens` database tables.
- Session store, cookie jar (`eatwhat_locale`), and `localStorage` (`eatwhat_theme`).
- Mailer (password reset notifications).
- Laravel Wayfinder generated routes/actions (`resources/js/wayfinder/`) and Spatie TypeScript Transformer (`resources/js/generated/generated.d.ts`).

## Tests

- `tests/Feature/ExampleTest.php` - smoke check on `home` route using `Pest\Laravel\get`.
- `tests/Feature/FoundationAndAuthenticationTest.php` - guest vs auth `/`, non-prod `/ui-showcase`, register + validation + duplicate email, login + logout + 429 throttle, password reset notification & valid/invalid token, guest/auth route guards, settings profile & password updates, locale persistence & RTL shared prop.
- `resources/js/__tests__/i18n.test.ts` - `en`/`ar` key parity, locale normalization, DOM `lang`/`dir` sync.
- `resources/js/__tests__/useTheme.test.ts` - Light/Dark/System switching, `localStorage`, `color-scheme`, `<meta name="theme-color">`, OS `matchMedia` change handling.
- `tests/e2e/smoke.spec.ts` - full Playwright browser smoke test (Welcome, `/ui-showcase` interactions, registration, Overview, Settings theme/locale persistence across reload, `375x812` mobile zero overflow, sign out).

## Notes

- Offline persistence (Dexie/IndexedDB) and service-worker caching are intentionally **not** active in Stage 1.
- `/ui-showcase` is mounted only outside production (`!app()->isProduction()`) and should be removed or gated before final release if no longer needed.
