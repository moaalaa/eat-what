# Database Conventions

These rules apply whenever an AI agent creates or changes database
schemas, migrations, models, validation, casts, API resources,
factories, seeders, or related application logic.

## 1. Review Existing Code First

Before making database changes:

1.  Read relevant feature documentation in `docs/`.
2.  Inspect the existing migrations, models, casts, enums, validation
    rules, resources, factories, and tests involved.
3.  Follow established project conventions and reuse existing enums or
    translation mechanisms where appropriate.
4.  Identify effects on existing records, API consumers, queries, forms,
    and related features.
5.  If requirements conflict with existing behavior or a safe migration
    path is unclear, ask before proceeding.
6.  Do not assume documentation is accurate when the implementation says
    otherwise; reconcile discrepancies deliberately.

## 2. Multilingual User-Facing Text

Any `VARCHAR`/string field whose value is displayed to users must store
translations as JSON, using language keys `ar` and `en`.

Use a JSON column in migrations:

``` php
$table->json('name');
$table->json('description')->nullable();
```

Example value:

``` json
{
    "ar": "اسم المنتج",
    "en": "Product name"
}
```

This applies to user-facing content such as names, titles, descriptions,
labels, and other display text.

### Exception: `username`, `users.name`

`username` is a single-language identifier. Keep it as a regular string
column; do not convert it to a translation JSON field.

### Implementation requirements

-   Inspect the project's existing translation/access conventions before
    implementing a new one.
-   Keep reads, writes, validation, forms, API resources, factories,
    seeders, and tests consistent with the project's established
    approach.
-   Validate the expected language keys and value types.
-   Do not convert technical identifiers, machine-readable values,
    secrets, hashes, or other non-display data to JSON merely because
    they are strings.
-   For existing columns, plan a safe data migration that preserves
    current values and supports rollback where practical. Do not change
    a populated column's type without considering existing data and
    application compatibility.
-   If it is unclear whether a field is user-facing, inspect its usage
    and ask when necessary.

## 3. Every Module Must Have `is_active`

Every module must include an `is_active` boolean column:

``` php
$table->boolean('is_active')->default(true);
```

-   Follow the project's existing naming and default-value conventions
    if they are explicitly established.
-   Consider how inactive records should behave in queries, admin
    interfaces, APIs, jobs, and business logic; adding the column alone
    may not implement the intended behavior.
-   Add or update tests for activation/deactivation and relevant access
    or visibility behavior.
-   When changing an existing table, account for existing rows and
    choose a safe default.

## 4. Fixed-Value Fields Must Use PHP Backed String Enums

Fields representing a defined set of possible values---such as status,
type, state, or a fixed category---must use a PHP backed enum with
string values.

The database column remains a string, not a database-native `ENUM`:

``` php
$table->string('status')->default(Enum::default()->value);
```

Define or reuse a PHP enum:

``` php
<?php

namespace App\Enums;

enum OrderStatus: string
{
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case Cancelled = 'cancelled';
    case Completed = 'completed';
}
```

Cast the field using the project's Laravel model conventions. For
example:

``` php
protected function casts(): array
{
    return [
        'status' => OrderStatus::class,
    ];
}
```

Rules:

-   Reuse an existing enum when it represents the same domain concept;
    do not create duplicate enums.
-   Store the enum's backed string value in the database.
-   Use enum cases rather than scattered raw strings in application
    logic.
-   Apply appropriate enum validation to incoming data, following
    existing project patterns.
-   Update factories, seeders, API resources, and tests to use the enum
    consistently.
-   Do not create an enum for genuinely free-form text or values that
    users can define without a fixed set.
-   Before adding or changing cases, inspect existing records and
    callers to avoid breaking persisted values or integrations.

## 5. Tests and Documentation

Every new feature or change affected by these conventions must include
or update automated Pest tests in the same change.

Test relevant behavior, including:

-   Translation values for `ar` and `en`.
-   Validation of malformed or missing translation data where
    applicable.
-   Enum casting, accepted values, and invalid values.
-   `is_active` defaults and the behavior of inactive records.
-   Data migration behavior when existing records are affected.
-   Related authorization, validation, and edge cases appropriate to the
    feature.

Follow the project's existing Pest conventions. Use imported
`Pest\Laravel` functions instead of `$this->` methods whenever an
equivalent function exists. Reuse helpers from `tests/Pest.php`,
including `signIn()`, `apiSignIn()`, `signInAsAdmin()`, and
`apiSignInAsAdmin()`. Do not redundantly configure `RefreshDatabase` or
the base test case when `tests/Pest.php` already applies them globally.

For each new feature, create its own `docs/<feature_name>.md` file using
`snake_case`. For an existing feature, update its documentation and add
a `Changed in vX.Y.Z: ...` note under Notes without changing its
original Version added. Follow the project's version source; never guess
a version.

Run the targeted tests and then the full test suite. Report the actual
results and any failures; never claim success if tests were not run or
failed.

## 6. Completion Summary

When finishing work, summarize:

-   The relevant existing features and code reviewed.
-   The schema, models, enums, validation, and behavior changed.
-   The feature documentation added or updated.
-   The tests added or updated and the actual test results.
-   Any migration risks, compatibility concerns, or unresolved
    questions.
