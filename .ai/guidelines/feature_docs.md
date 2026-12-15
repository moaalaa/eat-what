## Review Existing Features First (mandatory)

Before you write any code for a new feature or a change, you MUST study what already exists. Do this first, not after.

1. List the files in `docs/` and read every doc related to your task. Match by feature name, and also by the tables, models, routes, jobs, events or services your task will touch (use the "Files" and "What it touches" sections of each doc to find overlap).
2. Open the real code listed in those docs' "Files" sections. Docs can be outdated, so the code is the source of truth.
3. Reuse existing actions, services, models, traits, policies and conventions instead of creating duplicates. Follow the patterns the old features already use (naming, structure, validation, response format).
4. Identify what your change could break: shared tables, shared services, events with other listeners, routes, config. Check those callers before editing.
5. If an old feature's doc is missing or wrong, fix or create it as part of your change.
6. If the docs and code conflict, or the intent is unclear, ask the user before continuing.
7. In your final summary, state which existing features you reviewed and how they relate to the new work.

## Feature Documentation (mandatory)

Every time you add a new feature, you MUST create a documentation file for it in the `docs/` directory **in the same change**. A feature is not finished until its doc exists.

### File naming

- Location: `docs/` (create it if missing)
- Name: feature name in `snake_case` + `.md`
- Examples: `docs/user_login.md`, `docs/export_orders_csv.md`, `docs/email_notifications.md`

### Required template

```md
# <Feature Name>

- **Version added:** vX.Y.Z
- **Status:** active | deprecated | removed

## Summary
One to three sentences: what the feature does and why it exists.

## Input
What goes in, with type and meaning: route params, request fields / FormRequest rules,
artisan command arguments and options, dispatched job or event payloads, config and env values.

## Output
What comes out, with type and meaning: HTTP/JSON responses, views, redirects, files created,
database changes, emitted events, notifications, queued jobs.

## Flow
Numbered steps from input to output, e.g. Route -> Controller -> Action/Service -> Model -> Response.

## Files
Every file that belongs to the feature, with a one-line role.
- `app/Http/Controllers/...` - what it does
- `database/migrations/...` - what it does

## What it touches
Anything the feature reads or modifies outside its own files: database tables, queues, cache,
other models/services, external APIs, config, packages, permissions/policies.

## Tests
Every test file for the feature, with what it covers.
- `tests/Feature/...Test.php` - what it covers
- `tests/Unit/...Test.php` - what it covers

## Notes
Limitations, edge cases, gotchas. (Optional)
```

### Rules

1. One feature = one file. Never merge features into one doc.
2. **Version added** is the version the feature ships in. Take it from the project's version source (`CHANGELOG.md`, `composer.json`, or `config('app.version')` if present). If unclear, ask the user; do not guess.
3. Document what the code actually does, with real file paths.
4. When you change an existing feature, update its doc and add `Changed in vX.Y.Z: <what changed>` under Notes. Never change "Version added".
5. When you remove a feature, set Status to `removed` with the version. Do not delete the doc.
6. Before starting work, check `docs/` for docs of related features.
7. Do not report a task as done until the doc is written and its tests pass.

## Testing (mandatory)

Every new feature or change MUST ship with automated tests written with **Pest**, in the same change as the code and the doc.

1. **Feature tests** (`tests/Feature/`): cover the feature end to end through its real entry points: HTTP routes, artisan commands, jobs, events, Livewire/Inertia components. Test the success path, validation failures, authorization (allowed and forbidden users), and edge cases.
2. **Unit tests** (`tests/Unit/`): cover isolated logic such as actions, services, helpers, value objects, enums and model methods/scopes. Unit tests must not need HTTP.
3. Use the project's Pest style: `describe('...')`, `it('...')` / `test('...')`, `expect()` assertions, datasets for repeated cases, and `beforeEach` for shared setup. Follow how existing tests in `tests/` are written.
4. **Never use `$this->` in tests.** Use Pest's function API from `Pest\Laravel` and import each one with a `use function` statement at the top of the test file:
   - `artisan()` not `$this->artisan()`
   - `get()`, `post()`, `put()`, `patch()`, `delete()` not `$this->get()` etc.
   - `getJson()`, `postJson()`, `putJson()`, `patchJson()`, `deleteJson()` not `$this->getJson()` etc.
   - `actingAs()`, `assertDatabaseHas()`, `assertDatabaseMissing()`, `assertDatabaseCount()`, `assertModelExists()`, `assertModelMissing()`, `assertSoftDeleted()`, `freezeTime()`, `travel()`, `withoutExceptionHandling()`, `mock()`/`partialMock()`, and so on.

   Example:
   ```php
   use function Pest\Laravel\assertDatabaseHas;
   use function Pest\Laravel\postJson;

   it('creates an order', function () {
       apiSignIn();

       postJson('/api/orders', ['name' => 'Test'])->assertCreated();

       assertDatabaseHas('orders', ['name' => 'Test']);
   });
   ```
   If a `Pest\Laravel` function exists for what you need, use it. Do not fall back to `$this->`.
5. **Use the existing helpers in `tests/Pest.php`** instead of creating users or authenticating by hand:
   - `signIn($user = null)`: web login as the given user, or a new factory user.
   - `apiSignIn($user = null)`: Sanctum login with all abilities.
   - `signInAsAdmin($user = null)`: web login as an admin (`UsersTypes::Admin`).
   - `apiSignInAsAdmin($user = null)`: Sanctum login as an admin.

   `tests/Pest.php` already extends `Tests\TestCase` and applies `RefreshDatabase` to all tests, so do not add `uses(...)` or `RefreshDatabase` again in test files. If you need a new shared helper, add it to `tests/Pest.php` in the same style, with a docblock.
6. Use model factories for data. Use fakes for external effects: `Queue::fake()`, `Event::fake()`, `Mail::fake()`, `Notification::fake()`, `Storage::fake()`, `Http::fake()`.
7. Name test files after the feature, e.g. `ExportOrdersCsvTest.php`, and keep them matching the snake_case doc name.
8. When you change an existing feature, update its tests and add tests for the new behaviour. Never delete or weaken a test to make it pass; fix the code or ask the user.
9. When fixing a bug, first add a failing test that reproduces it, then fix it.
10. Run the tests before finishing: the new ones with `php artisan test --filter=<Name>` (or `./vendor/bin/pest --filter=<Name>`), then the full suite to check nothing else broke. Do not report the task as done if any test fails.
11. List the test files in the feature doc's "Tests" section.
12. In your final summary, say which tests you added or changed and the result of the run.