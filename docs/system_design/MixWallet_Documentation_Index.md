# MixWallet — Documentation Index

**Last reviewed:** 2026-12-02  
**Design status:** Product/domain and financial specifications are complete. The MVP stack, hosting direction, and Laravel-native security approach are approved. Implementation is now starting; environment-specific checks will be performed as part of setup and deployment.

This index defines which document to use for each question and prevents old decision-log entries from being mistaken for current requirements. The single execution status tracker is `../implementation-tracker.md`.

---

# 1. Current source-of-truth order

When two documents conflict, use this order:

1. **Latest explicit product decision** recorded in the current Project Overview / Financial Accounting decision log.
2. **MixWallet_MVP_Workflows_and_Acceptance.md** for expected user-visible behavior and acceptance criteria.
3. **MixWallet_Full_ERD_and_Tables.md** for entities, relationships, and data constraints.
4. **MixWallet_Posting_Matrix.md** for exact accounting entries and balance effects.
5. **MixWallet_Migration_Blueprint.md** for migration order, database constraints, and indexes.
6. **MixWallet_Financial_Invariants_and_Test_Plan.md** for testable invariants and verification.
7. **MixWallet_Backup_and_Disaster_Recovery.md** for backup/restore policy.
8. **Roadmap.md** for high-level phase order and gates; `../implementation-tracker.md` is the only detailed task/status tracker.
9. **MixWallet_Technical_Stack.md** section 19 records the current Vue 3 + TypeScript + Inertia v3 UI decision and section 18 preserves the superseded Filament decision for history; **Stack Question.md** is a chronological decision log.
10. **Problem.md** is the problem statement and motivation, not the implementation schema.

Historical decision sections are retained for traceability. An old unchecked item is not an open user decision if a later approved section or one of the current design specifications resolves it. Remaining unchecked tasks are implementation, test execution, or stack/hosting verification.

---

# 2. Core product and scope

| Document | Responsibility |
|---|---|
| `Problem.md` | Problem statement and why MixWallet exists |
| `MixWallet_Project_Overview_AR.md` | Product scope, approved decisions, entities, and business rules |
| `MixWallet_MVP_Workflows_and_Acceptance.md` | User journeys, form fields, validations, screens, and MVP acceptance gates |
| `Roadmap.md` | Phases, dependencies, and completion criteria |

## MVP scope summary

- One internal Workspace shared by authorized users.
- EGP only.
- Daily Income, Expense, Transfer, and manual allocation.
- Owners, Wallets, and Financial Sources remain separate concepts.
- Goals, reservations, Funding Gaps, and Repayments.
- Receivables, Payables, and Debts.
- Income/Expense categories and XLSX import/export.
- MixCode Client/Project reference synchronization only.
- Reconciliation, audit, basic reports, and restorable backups.
- No automatic distribution rules, no bank sync, no multiple currencies, no mobile app, and no full ERP/statutory accounting scope in MVP.

---

# 3. Financial and data model

| Document | Responsibility |
|---|---|
| `MixWallet_Financial_Accounting_AR.md` | Financial meaning, balance definitions, and chronological decision log |
| `MixWallet_Full_ERD_and_Tables.md` | Current schema and relationships |
| `MixWallet_Posting_Matrix.md` | Exact Debit/Credit templates for every major event |
| `MixWallet_Migration_Blueprint.md` | Table creation order, FK/unique/check constraints, indexes, and aggregate-validation boundaries |
| `MixWallet_Financial_Invariants_and_Test_Plan.md` | Positive/negative/boundary, concurrency, idempotency, reversal, integration, and recovery tests |

## Financial source of truth

- Journal Entries/Lines are the only financial ledger.
- Financial Source Book Balance is derived from its linked GL account.
- Wallet Balance is derived from source-account Journal Lines with that Wallet dimension.
- Unallocated is a source-level bucket, never a Wallet or Owner.
- Goal Movements are the source for Reserved Balance.
- Source Allocations and provenance remaining amounts are rebuildable projections, not independent balances.
- Never add Source balances to Wallet balances.

---

# 4. Operations and security

| Document | Responsibility |
|---|---|
| `MixWallet_Backup_and_Disaster_Recovery.md` | Backup, restore, access security, and recovery runbook |
| `MixWallet_Financial_Invariants_and_Test_Plan.md` | Audit, authorization, concurrency, and data-integrity verification |
| `MixWallet_MVP_Workflows_and_Acceptance.md` | User permissions and administrative behavior |

---

# 5. Stack review — closed; implementation starts

The current UI decision is Vue 3 + TypeScript + Inertia v3 with shadcn-vue, Reka UI, Tailwind CSS 4, Lucide Vue, TanStack Vue Table when needed, Wayfinder, Spatie Data and TypeScript Transformer. The Filament 5 / Livewire 4 entry is historical and superseded. Use `MixWallet_Technical_Stack.md` section 19 for the current stack. Do not reopen settled choices without a concrete implementation blocker.

- `MixWallet_Technical_Stack.md`
- `Stack Question.md`

Implementation will validate actual runtime requirements, deployment steps, backups, and recovery against the already selected hosting environment. These are execution checks, not pending stack-selection decisions.

Do not reopen settled product or accounting rules during stack selection unless a real technical constraint makes a specific rule infeasible; if that happens, isolate the conflict and present its consequences before changing the requirement.

---

# 6. Current completion state

| Area | Status |
|---|---|
| Product decisions and MVP scope | Complete |
| Owner / Wallet / Financial Source model | Complete |
| Income / Expense / Transfer / Allocation rules | Complete |
| Goals / Funding Gaps / Repayments | Complete |
| Categories and XLSX behavior | Complete |
| MixCode sync behavior | Complete |
| ERD and data relationships | Complete at specification level |
| Posting Matrix | Complete at specification level |
| Migration Blueprint | Complete at specification level |
| Financial invariants and test plan | Complete at specification level |
| MVP workflows and acceptance criteria | Complete at specification level |
| Backup/restore policy | Defined; host-specific validation remains |
| Frontend framework and UI foundation | Approved: Vue 3, TypeScript, Inertia v3, shadcn-vue, Reka UI, Tailwind CSS 4; remaining UI packages are tracker tasks |
| Backend foundation | Approved: PHP 8.4+, Laravel 13.x, MySQL 8 / InnoDB, Modular Monolith |\n| MVP stack and hosting direction | Approved; practical environment checks happen during implementation and deployment |
| Actual migrations, application code, and feature test execution | Not started; Laravel starter migrations and example tests only |

**Important:** “Complete at specification level” does not mean code has been implemented or production-tested. It means the decisions and implementation requirements are documented well enough to build. Track actual implementation status only in `../implementation-tracker.md`.


## Stack decision update — Data Objects and TypeScript — 2026-11-22

Approved:
- Spatie Laravel Data v4 for PHP Data Objects and data contracts.
- Spatie Laravel TypeScript Transformer v3 for generating TypeScript definitions.
- Use the official `LaravelDataTypeScriptTransformerExtension` integration documented for transformer v3, not the legacy v2 integration API.

Compatibility with Laravel 13 and PHP 8.4+ was checked against Spatie documentation and package requirements. Actual dependency resolution, installation, and generated-type tests remain implementation tasks.


## Stack decision update — Testing and PHP formatting — 2026-11-22

Approved:
- Pest 5 for backend Unit, Feature, integration, and financial tests.
- Laravel Pint for PHP code formatting.
- Pest runs on top of PHPUnit; the two are not mutually exclusive.

Pest 5's PHP 8.4+ requirement matches the project's approved PHP baseline. Actual installation, Laravel plugin resolution, test execution, and CI integration remain implementation tasks.

## Stack decision update — Dependency management — 2026-11-22

Approved:
- Composer for PHP dependencies, tracked with `composer.lock`.
- NPM for JavaScript/React dependencies, tracked with `package-lock.json`.
- Use `composer install` and `npm ci` in environments that must reproduce the locked dependency versions.
- No additional package manager (Yarn, pnpm, or Bun) is needed for the current stack.

The package managers are approved; actual dependency installation and lockfile creation remain implementation tasks.


## Stack decision update — Filament UI — 2026-11-23

Approved:
- Filament 5 as the primary application UI framework.
- Livewire 4 for interactive behavior.
- Tailwind CSS 4.1+ for styling and the MixWallet design system.
- This supersedes the previous React + TypeScript + Inertia + shadcn/ui + Base UI decision.
- React is not part of the MVP frontend baseline. Reconsider it only for a demonstrated specialized UI need.
- Spatie Laravel Data v4 remains available for PHP data contracts; TypeScript Transformer is no longer an MVP dependency unless a TypeScript frontend is introduced.

No product, accounting, ERD, posting, or migration decisions are changed by this UI stack update.
