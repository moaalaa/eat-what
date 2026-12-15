# MixWallet — Implementation Tracker

**Last reviewed:** 2026-12-02  
**Branch:** `main`  
**Tracker status:** Initial implementation baseline  
**Source of truth:** This is the single execution tracker. Do not create parallel task trackers in other documents.

> This tracker converts the approved specifications into implementation work. A task is not complete because its design is documented: mark it Completed only after the code, acceptance criteria, and required tests are present and verified. Update this file as implementation progresses.

## How to use this tracker

- Hierarchy: **Phase → Workstream → Task → Subtasks**.
- Every subtask has its own status checkbox.
- Statuses: `[x] Completed`, `[~] In Progress`, `[ ] Pending`, `[!] Blocked`, `[-] Deferred`.
- Keep task IDs stable. Update this file rather than creating parallel trackers.
- A parent task is complete only when all required subtasks are Completed and its acceptance criteria pass.
- Before starting a task, read its referenced design sections and inspect the real callers/files it affects.
- Every financial write must follow the approved posting rules, transaction boundaries, locking, idempotency, audit requirements and tests.
- Do not add multi-currency, bank synchronization, automatic distribution rules, native mobile apps or full ERP/statutory accounting to the MVP.

## Current implementation baseline

- [x] `MW-000` Laravel 13 starter application with Vue 3, Inertia, TypeScript and Tailwind CSS 4 is already committed in the repository.

| Area | Verified repository state | Tracker treatment |
|---|---|---|
| Laravel | Laravel 13 project exists; lockfile resolves Laravel 13.44.1 | Foundation exists |
| PHP | `composer.json` allows `^8.3`; approved baseline is PHP 8.4+ | Reconcile constraint |
| Frontend | Vue 3.5.46, Inertia Vue 3.11.0, TypeScript and Tailwind 4.3.5 are locked | Foundation exists |
| UI foundation | shadcn-vue, Reka UI, TanStack Vue Table and Lucide Vue are absent from package lock | Not installed |
| Routes/pages | Default home route and starter Welcome page only | No product screens |
| Database | Only Laravel default users/cache/jobs migrations exist | No MixWallet schema |
| Domain code | No MixWallet financial models/actions/enums found | Not implemented |
| Tests | Pest 5.3.7 and Pint 1.32.3 are locked; only example tests exist | Tooling exists; product tests do not |
| Data contracts | Spatie Data 4.23.1 and TypeScript Transformer 3.3.0 are locked; provider exists | Verify runtime generation |
| Wayfinder | `dev-next` is locked and Vite plugin exists | Verify generated routes |
| CI | GitHub Actions test workflow exists | Inspect and align checks |

**Note:** Repository inspection confirms tracked files and lockfile versions, not the user's local PHP runtime, successful local dependency installation, live database engine/version or Hostinger compatibility. Those require execution in the target environment.

---

# Phase 0 — Foundation and engineering workflow

**Goal:** Make the existing Laravel/Vue starter a reproducible, tested base.

## 0.1 Runtime and dependency baseline

### T0.1 — Align PHP and dependency requirements
- [x] `MW-001` Confirm local PHP CLI is 8.4+ and record the exact version.
- [x] `MW-002` Confirm target MySQL is version 8 with InnoDB and record the exact version.
- [x] `MW-003` Reconcile the `composer.json` PHP constraint with PHP 8.4+; change it only after verifying lockfile/runtime compatibility.
- [x] `MW-004` Run `composer validate` and `composer install` from the committed lockfile; resolve reproducibility issues.
- [x] `MW-005` Run `npm ci` from `package-lock.json` and confirm a clean install.
- [x] `MW-006` Record and verify the locked versions for Laravel, Inertia, Vue, Tailwind, Pest, Pint, Wayfinder, Spatie Data and TypeScript Transformer. Runtime installation is checked separately.
- [x] `MW-007` Boot the application and render the existing home page after a clean install.

**Acceptance:** A clean environment installs from both lockfiles, boots the app and runs starter checks without relying on untracked local files.

## 0.2 Application quality gates

### T0.2 — Establish reliable local and CI checks
- [x] `MW-008` Inspect the current GitHub Actions workflow and record the checks it actually runs (PHP 8.4, Node 22, `composer setup`, then `composer ci:check`).
- [x] `MW-009` Align CI with frontend checks, TypeScript checks, Pint, PHPStan and the Pest suite.
- [x] `MW-010` Verify `composer test`, `composer ci:check`, `npm run check` and `npm run types:check`; correct only real mismatches.
- [x] `MW-011` Review placeholder Pest helpers/expectations and retain only useful shared setup.
- [x] `MW-012` Document the required checks for feature completion.

**Acceptance:** The same documented checks run locally and in CI; failures are visible and not silently skipped.

## 0.3 Frontend foundation and design system

### T0.3 — Complete the approved Vue UI foundation
- [ ] `MW-013` Install and configure shadcn-vue with the approved Vue + Tailwind 4 setup.
- [ ] `MW-014` Configure Reka UI as the headless interaction/accessibility foundation behind shadcn-vue components.
- [ ] `MW-015` Add Lucide Vue and establish the icon import convention.
- [ ] `MW-016` Add TanStack Vue Table when implementing the first data table; use server-side filtering, sorting and pagination for financial data.
- [ ] `MW-017` Define MixWallet design tokens: brand palette, semantic colors, typography, spacing, radii, borders and elevation.
- [ ] `MW-018` Implement light/dark theme tokens and verify semantic contrast.
- [ ] `MW-019` Implement Arabic RTL and English LTR switching with the existing vue-i18n setup.
- [ ] `MW-020` Define responsive application shell and navigation behavior for desktop and mobile-sized web.
- [ ] `MW-021` Build shared Button, Input, Select, Dialog, Sheet, Table, Badge, Empty State, Alert and Confirm components as needed.
- [ ] `MW-022` Build MoneyDisplay with consistent EGP formatting, sign, precision and direction.
- [ ] `MW-023` Verify Inertia page resolution and production build with Vite and Wayfinder.

**Acceptance:** A responsive bilingual shell works in both themes; components follow MixWallet's identity rather than exposing starter-kit UI.

## 0.4 Data contracts and route generation

### T0.4 — Verify Spatie Data, TypeScript generation and Wayfinder
- [x] `MW-024` Verify the TypeScript Transformer provider is registered in `bootstrap/providers.php`.
- [ ] `MW-025` Create one representative Spatie Data object and verify generated TypeScript output.
- [ ] `MW-026` Add a repeatable check for generated types, including a Data Collection example.
- [ ] `MW-027` Verify Wayfinder generates route/action definitions during Vite development and production build.
- [ ] `MW-028` Document generated files that are committed versus regenerated; never hand-edit generated output.

**Acceptance:** Data contracts and route definitions are reproducible from source and documented commands.

---

# Phase 1 — Workspace, users and access boundaries

**Goal:** Establish the single-MVP-Workspace data boundary, authentication, membership and authorization before financial data exists.

**References:** ERD sections 1–2; Migration Blueprint Group A; MVP Workflows section 15; Financial Invariants section 2.5.

## 1.1 Workspace schema and lifecycle

### T1.1 — Create the single Workspace foundation
- [ ] `MW-029` Create Workspace migration with approved identity, name, currency and timestamps.
- [ ] `MW-030` Create Workspace model, casts, factory and relationships.
- [ ] `MW-031` Create initial Workspace seeder/configuration without silently creating multiple workspaces.
- [ ] `MW-032` Add database uniqueness and foreign-key structure to keep related records within the same Workspace.
- [ ] `MW-033` Test one-Workspace MVP behavior and Workspace relationship integrity.
- [ ] `MW-034` Implement an explicit current-Workspace resolver for authenticated requests.

**Acceptance:** The MVP operates in one Workspace; Workspace identifiers still enforce relational integrity. This is not SaaS multi-tenancy.

## 1.2 Users, membership and authentication

### T1.2 — Implement Workspace membership
- [ ] `MW-035` Review default users migration/model against the approved ERD before changing them.
- [ ] `MW-036` Create Workspace membership migration/model and unique membership constraints.
- [ ] `MW-037` Link authenticated users to Workspace membership without cross-Workspace leakage.
- [ ] `MW-038` Configure the approved authentication and session behavior.
- [ ] `MW-039` Implement account disable/activation without deleting identity or historical actor references.
- [ ] `MW-040` Prevent disabled users from authenticating or submitting new operations.
- [ ] `MW-041` Allow authorized reactivation while retaining previous permissions.
- [ ] `MW-042` Test login, logout, disabled accounts and reactivation.

**Acceptance:** Membership and authentication are enforced on protected routes; disabled users cannot start new work and history remains attributable.

## 1.3 Roles and permissions

### T1.3 — Implement the approved access-control model
- [ ] `MW-043` Implement roles/permissions schema and select one consistent Laravel-compatible permission approach.
- [ ] `MW-044` Define and seed the initial Workspace administrator role and permissions.
- [ ] `MW-045` Add policies for Workspace membership and administrative actions.
- [ ] `MW-046` Allow Manage Users permission to update other users' permissions.
- [ ] `MW-047` Allow permitted users to update their own permissions, including removing Manage Users from themselves.
- [ ] `MW-048` Prevent users from disabling their own current account.
- [ ] `MW-049` Prevent disabling the last active administrator.
- [ ] `MW-050` Test allowed/denied changes, self-change, self-disable and last-admin protection.
- [!] `MW-051` Resolve whether members can see all Owners/Wallets or only explicitly shared ones before granting Hamza access to real financial data.

**Acceptance:** Every protected action authorizes on the server; UI hiding is not authorization. Owner-level privacy is not assumed until explicitly decided.

---

# Phase 2 — Identity and master data

**Goal:** Implement stable entities referenced by financial transactions.

**References:** ERD sections 3–5; Migration Blueprint Groups B–D; MVP Workflows sections 4–5 and 12.

## 2.1 Party and Owner identity

### T2.1 — Build Party and Owner records
- [ ] `MW-052` Create Party migration/model with approved translated display fields and identity constraints.
- [ ] `MW-053` Create Owner migration/model linked to one Party; enforce person, organization and other types.
- [ ] `MW-054` Add backed string OwnerType enum and model casts.
- [ ] `MW-055` Implement Owner create, edit, list, show, archive and restore actions.
- [ ] `MW-056` Preserve historical references for archived Owners and reject new financial use.
- [ ] `MW-057` Test identity rules, Owner type validation, archive/restore and historical references.

## 2.2 Financial Sources

### T2.2 — Implement Financial Source lifecycle and GL linkage
- [ ] `MW-058` Create Financial Source migration/model with mandatory Owner, name, type, state and optional type-specific details.
- [ ] `MW-059` Add backed string FinancialSourceType enum: bank_account, e_wallet, cash and other.
- [ ] `MW-060` Create one dedicated GL Asset account atomically when a Financial Source is created.
- [ ] `MW-061` Generate GL account code from the approved source-type account group and enforce uniqueness.
- [ ] `MW-062` Prevent changing Financial Source type after creation.
- [ ] `MW-063` Reject archiving a Financial Source while Book Balance is non-zero.
- [ ] `MW-064` Preserve archived source history and prevent new financial selection.
- [ ] `MW-065` Implement Financial Source create/edit/list/show/archive screens and validation.
- [ ] `MW-066` Test ownership, GL account creation, code generation, immutable type and archive rejection.

## 2.3 Wallets

### T2.3 — Implement Owner Wallets independently from Financial Sources
- [ ] `MW-067` Create Wallet migration/model with one Owner, WalletType, currency, optional Project, visual metadata and archive state.
- [ ] `MW-068` Add backed string WalletType enum: general, project, purpose and other.
- [ ] `MW-069` Enforce one Owner per Wallet while allowing funds from multiple Financial Sources.
- [ ] `MW-070` Implement Wallet create/edit/list/show/archive/restore actions.
- [ ] `MW-071` Warn before archiving a Wallet with balance, Goal reservations or open obligations.
- [ ] `MW-072` Prevent archived Wallet selection in new transactions while retaining history.
- [ ] `MW-073` Test Owner relation, multi-source provenance, archive warnings and selection rejection.

## 2.4 External Parties and Projects

### T2.4 — Implement counterparties and local project references
- [ ] `MW-074` Implement External Party role/relationship using unified Party identity.
- [ ] `MW-075` Create local Project records and optional Client/Party relationship.
- [ ] `MW-076` Allow a Project without a Client.
- [ ] `MW-077` Reject a transaction linking a Client independently without a Project.
- [ ] `MW-078` Test Party roles, Project without Client and Client-through-Project rules.

## 2.5 Transaction categories

### T2.5 — Build separate Income and Expense category trees
- [ ] `MW-079` Create Transaction Category migration/model with movement type, parent, description, color, sort order and archive state.
- [ ] `MW-080` Add backed string category type enum and enforce maximum depth of parent + direct child.
- [ ] `MW-081` Enforce name uniqueness across each movement-type tree after normalization.
- [ ] `MW-082` Implement category create/edit/reorder/list; allow selecting a parent with children.
- [ ] `MW-083` Prevent changing category level or moving a child to another parent.
- [ ] `MW-084` Allow renaming after use while preserving historical category links.
- [ ] `MW-085` Prevent archiving a used category or a parent with a used child.
- [ ] `MW-086` Implement atomic parent archive/restore and archived-category editing/reordering rules.
- [ ] `MW-087` Implement full-tree copy for active categories only, with new IDs and same movement type.
- [ ] `MW-088` Test uniqueness, depth, selection, archive/restore, copy and history.

---

# Phase 3 — General Ledger and financial posting engine

**Goal:** Prove the financial core before exposing transaction-entry screens.

**References:** ERD sections 8 and 14; Posting Matrix; Migration Blueprint Groups C/F; Financial Invariants sections 2–5 and 9.

## 3.1 Chart of Accounts and journal schema

### T3.1 — Create the General Ledger schema
- [ ] `MW-089` Create Ledger Account migration/model with account groups, hierarchy, code, name, normal balance and active state.
- [ ] `MW-090` Seed the approved Chart of Accounts groups: Assets, Liabilities, Equity, Income and Expenses.
- [ ] `MW-091` Implement account-code generation and uniqueness for approved groups.
- [ ] `MW-092` Create Journal Entry migration/model linked to one source Transaction and one currency.
- [ ] `MW-093` Create Journal Line migration/model with debit/credit amounts and analytical dimensions.
- [ ] `MW-094` Enforce exactly one side (Debit or Credit) per line and positive integer minor-unit amounts.
- [ ] `MW-095` Add database constraints and indexes from the Migration Blueprint.
- [ ] `MW-096` Test foreign keys, unique keys, allowed values and cross-Workspace integrity.

## 3.2 Posting engine

### T3.2 — Implement immutable balanced posting
- [ ] `MW-097` Define minimal posting input contracts with Spatie Data; do not pass Eloquent Models directly to UI.
- [ ] `MW-098` Implement one explicit posting Action that creates Journal Entry and Lines in a database transaction.
- [ ] `MW-099` Validate total Debits equal total Credits per Journal Entry/currency before commit.
- [ ] `MW-100` Reject edits/deletes to posted Journal Entries and Lines through application rules.
- [ ] `MW-101` Calculate account balances from posted Journal Lines only.
- [ ] `MW-102` Implement Posting Matrix templates for opening balance, Income, Expense, Transfer, Allocation, obligations, Goal spend and adjustments.
- [ ] `MW-103` Add idempotency identity/unique constraint to prevent duplicate posting on retries.
- [ ] `MW-104` Add row locks and deterministic lock order for Workspace, Sources, Wallets, Goals and obligation rows.
- [ ] `MW-105` Commit transaction details, journal, allocations, Goal impacts and audit events atomically.
- [ ] `MW-106` Implement reversal as a new immutable linked transaction/entry; never mutate original posting.
- [ ] `MW-107` Enforce full/partial reversal limits and block reversal while dependent movements remain unresolved.
- [ ] `MW-108` Add unit tests for posting calculations and feature tests for every posting entry point.
- [ ] `MW-109` Add negative/boundary tests for unbalanced entries, duplicate keys, immutable journals and invalid reversals.
- [ ] `MW-110` Add concurrency tests using separate MySQL connections/processes, not SQLite-only substitutes.

## 3.3 Financial balance projections and provenance

### T3.3 — Build rebuildable balance and provenance projections
- [ ] `MW-111` Derive Financial Source Book Balance from its linked GL account.
- [ ] `MW-112` Derive Wallet Balance from source-account Journal Lines carrying the Wallet dimension.
- [ ] `MW-113` Implement source-level Unallocated; never create an Unallocated Wallet or Owner.
- [ ] `MW-114` Implement Source Allocation/provenance remaining amounts as rebuildable projections, not financial truth.
- [ ] `MW-115` Implement Allocation Movements using from/to Wallet or Unallocated buckets, not projection-row foreign keys.
- [ ] `MW-116` Implement provenance lots and partial transfer allocation without consuming one lot twice.
- [ ] `MW-117` Implement a command/service to rebuild projections from journal and movement history.
- [ ] `MW-118` Assert Wallet balances + Unallocated equal Source Book Balance without double-counting source totals.
- [ ] `MW-119` Test projection rebuild equality, mixed provenance, partial transfer and source reconciliation.

**Financial-core gate:** Do not expose normal financial entry screens until T3.1–T3.3 pass schema, posting, concurrency, reversal and projection tests.

---

# Phase 4 — Daily transactions and internal allocation

**Goal:** Implement the daily money movement workflows.

**References:** MVP Workflows sections 6–9; Posting Matrix; ERD sections 6–7; Financial Invariants sections 3–5.

## 4.1 Opening balances

### T4.1 — Record initial real balances
- [ ] `MW-120` Implement opening_balance transaction type and require every opening Journal Entry to link to its Transaction.
- [ ] `MW-121` Implement opening balance per Financial Source with explicit amount and initial Wallet/Unallocated attribution.
- [ ] `MW-122` Validate opening allocations reconcile to Source Book Balance and never invent unexplained Wallet balances.
- [ ] `MW-123` Test zero/non-zero openings, multiple Wallets, Unallocated and duplicate submissions.

## 4.2 Income and manual distribution

### T4.2 — Implement Income entry and posting
- [ ] `MW-124` Create Income transaction details and required category/source/receiving Owner/Wallet fields.
- [ ] `MW-125` Implement Income form with amount, source, receiving Owner/Wallet, category, date/time, description and reference.
- [ ] `MW-126` Filter receiving Wallet choices by selected Owner and active state.
- [ ] `MW-127` Implement optional manual distribution rows with destination Owner then Wallet selection.
- [ ] `MW-128` Reject duplicate destination Wallets, receiving Wallet, inactive destinations and same receiving Owner.
- [ ] `MW-129` Validate distribution total does not exceed gross Income; keep remainder in receiving Wallet.
- [ ] `MW-130` Store immutable allocation snapshots and post Income exactly once regardless of destination count.
- [ ] `MW-131` Implement collection fee as a separate linked Expense, posted once and atomically with Income submission.
- [ ] `MW-132` Test no distribution, partial distribution, multiple Wallets for one Owner, over-allocation and collection fee.

## 4.3 Expense and reserved-fund impact

### T4.3 — Implement Expense entry and posting
- [ ] `MW-133` Create Expense details with exactly one Expense Owner, Wallet, Financial Source and active Expense category.
- [ ] `MW-134` Implement Expense form with independent Source and Owner/Wallet selection.
- [ ] `MW-135` Require Wallet Owner to equal Expense Owner; do not require Source Owner to match.
- [ ] `MW-136` Enforce one Financial Source per Expense; split multi-source invoices into separate Expenses with shared reference.
- [ ] `MW-137` Reject Expense if resulting Wallet Balance would be negative.
- [ ] `MW-138` Allow Expense within Free Balance without Goal impact confirmation.
- [ ] `MW-139` If Expense exceeds Free but not Wallet Balance, require confirmation and manual Goal impact selection.
- [ ] `MW-140` Require selected Goal impacts to equal the excess exactly and stay within each Goal's reserved contribution from that Wallet.
- [ ] `MW-141` Create Funding Gaps and Repayments for reserved money used outside a Goal while retaining original reservations.
- [ ] `MW-142` Commit Expense, journal, Goal impacts, Funding Gaps and Repayments atomically.
- [ ] `MW-143` Implement fixed bank/service fees as ordinary Expenses with explicit Source and Wallet.
- [ ] `MW-144` Test Owner/Source independence, insufficient funds, reserved funds, invalid Goal impacts, split invoice and fees.

## 4.4 Transfers

### T4.4 — Implement Financial Source Transfer
- [ ] `MW-145` Create Transfer transaction/detail schema with source, destination, amount, date/time and reference.
- [ ] `MW-146` Require distinct Financial Sources owned by the same Owner and using EGP.
- [ ] `MW-147` Implement Transfer form without asking users to rebuild Wallet composition manually.
- [ ] `MW-148` Preserve exact Wallet and Unallocated splits from source to destination.
- [ ] `MW-149` Carry provenance across partial transfers without consuming the same lot twice.
- [ ] `MW-150` Keep Transfer out of Income and Expense reporting.
- [ ] `MW-151` Link optional transfer fee as a separate Expense and deduct it once.
- [ ] `MW-152` Test same-Owner rule, cross-Owner rejection, partial splits, insufficient balance, fee and reversal.

## 4.5 Internal Wallet allocation

### T4.5 — Implement reclassification inside one Financial Source
- [ ] `MW-153` Create Allocation transaction and immutable Allocation Movement schema.
- [ ] `MW-154` Support Wallet-to-Wallet, Wallet-to-Unallocated and Unallocated-to-Wallet movements.
- [ ] `MW-155` Reject same-bucket and Unallocated-to-Unallocated movements.
- [ ] `MW-156` Lock Source and affected Wallets, then revalidate amounts before posting.
- [ ] `MW-157` Post Allocation as balanced reclassification on the same source GL account with no cash/Income/Expense effect.
- [ ] `MW-158` Test Source Book Balance unchanged and Wallets + Unallocated reconciliation.

## 4.6 Transaction history and details

### T4.6 — Build transaction browsing and correction flows
- [ ] `MW-159` Build paginated transaction index with server-side search/date/type/source/Owner/Wallet/category filters.
- [ ] `MW-160` Build transaction detail page with user-facing data, applied distribution, linked references and reversal state.
- [ ] `MW-161` Restrict journal/technical details to authorized users; keep normal UI free of accounting jargon.
- [ ] `MW-162` Implement attachment upload/download using private storage and authorization checks.
- [ ] `MW-163` Implement correction by reversal plus replacement; never edit posted financial fields.
- [ ] `MW-164` Test filters, pagination, snapshots, attachment access and reversal dependency blocks.

---

# Phase 5 — Goals, Funding Gaps and obligations

**Goal:** Track reserved funds and money owed without duplicating cash or Income/Expense.

**References:** MVP Workflows sections 10–11; ERD sections 9–10; Posting Matrix; Financial Invariants sections 2–5.

## 5.1 Goals and reservations

### T5.1 — Implement Goal lifecycle and contributions
- [ ] `MW-165` Create Goal schema with name, description, target amount, optional due date and status.
- [ ] `MW-166` Create Goal Movement schema linked to Goal, Wallet, amount and movement type.
- [ ] `MW-167` Implement Goal create/edit/list/detail/archive without deleting movement history.
- [ ] `MW-168` Implement Fund from Free Balance only and allow multiple Wallet contributions.
- [ ] `MW-169` Implement partial/full Release without changing cash or Source Book Balance.
- [ ] `MW-170` Implement Goal Spend as real Expense linked to Goal and atomically reduce Wallet and Reserved Balance once.
- [ ] `MW-171` Display Target, Funded, Remaining, Reserved, Free and optional due date from authoritative movements.
- [ ] `MW-172` Test multi-Wallet funding, constraints, release, spend and currency mismatch.

## 5.2 Funding Gaps and Repayments

### T5.2 — Implement reserved-fund usage and repayment tracking
- [ ] `MW-173` Create Funding Gap schema linked to affected Wallet, Goal and triggering Expense.
- [ ] `MW-174` Create Repayment schema with amount, optional due date, paid/outstanding amount and status.
- [ ] `MW-175` Create Funding Gap and Repayment atomically when a confirmed Expense consumes reserved money.
- [ ] `MW-176` Implement partial/full Repayment linked to a cash Transaction.
- [ ] `MW-177` Implement repayment cancellation with mandatory reason and immutable history.
- [ ] `MW-178` Display open Funding Gaps and outstanding Repayments in Wallet/Goal details.
- [ ] `MW-179` Test exact gap, partial repayment, duplicate submission, cancellation and retry.

## 5.3 Receivables, Payables and Debts

### T5.3 — Implement obligations and settlements
- [ ] `MW-180` Create Receivable schema for amounts owed to Workspace/Owner by External Party.
- [ ] `MW-181` Create Payable schema for real amounts owed by Workspace/Owner to External Party.
- [ ] `MW-182` Create Debt schema for obligations between creditor and debtor External Parties.
- [ ] `MW-183` Add principal, currency, optional due date, description, status and applicable Owner/Project references.
- [ ] `MW-184` Implement partial/full Receivable collection as separate cash Transactions without recognizing Income twice.
- [ ] `MW-185` Implement partial/full Payable settlement without recording Expense twice.
- [ ] `MW-186` Implement loan receipt and principal repayment separately from interest Expense.
- [ ] `MW-187` Keep internal Owner distribution separate from Payable unless a real external obligation exists.
- [ ] `MW-188` Test partial/full settlement, duplicate recognition, principal/interest and Party identity reuse.

---

# Phase 6 — Reconciliation, reports and dashboard

**Goal:** Make every displayed financial number explainable from source records.

**References:** MVP Workflows sections 3, 14 and 16; ERD section 11; Financial Invariants sections 2 and 8.

## 6.1 Reconciliation

### T6.1 — Implement source reconciliation
- [ ] `MW-189` Create Account Reconciliation schema linked to Financial Source and statement date.
- [ ] `MW-190` Support known Actual Balance, unknown and unverified states; never convert unknown to zero.
- [ ] `MW-191` Calculate difference between Book Balance and entered Actual Balance.
- [ ] `MW-192` Create review items/notes for unexplained differences without journal effect.
- [ ] `MW-193` Link a confirmed cause to the correct financial Transaction/Adjustment before resolving the item.
- [ ] `MW-194` Prevent closing reconciliation while unexplained differences remain.
- [ ] `MW-195` Test that unknown/unexplained differences never create Income, Expense or automatic adjustments.

## 6.2 Reports

### T6.2 — Build approved operational reports
- [ ] `MW-196` Build Source report with Book Balance, Actual Balance state and reconciliation status.
- [ ] `MW-197` Build Owner allocation report without adding source cash to Wallet allocations.
- [ ] `MW-198` Build Wallet report with Balance, Reserved, Free and source/provenance composition.
- [ ] `MW-199` Build Income/Expense reports by date, category, Owner, Wallet and Project.
- [ ] `MW-200` Build Project summary for receipts, refunds, expenses and net receipts.
- [ ] `MW-201` Build Transfer and internal Allocation activity report.
- [ ] `MW-202` Build Goals, Funding Gaps, Repayments and open obligations report.
- [ ] `MW-203` Build reconciliation review and reversal history reports.
- [ ] `MW-204` Add CSV export with authorization and server-side filters.
- [ ] `MW-205` Test report totals against Journal Lines and movement history.

## 6.3 Dashboard

### T6.3 — Build the daily financial overview
- [ ] `MW-206` Display total Book Balance across Financial Sources only.
- [ ] `MW-207` Display per-Source balances and reconciliation status with drill-down.
- [ ] `MW-208` Display Wallet balances grouped by Owner with Reserved and Free amounts.
- [ ] `MW-209` Display source-level Unallocated amounts separately.
- [ ] `MW-210` Display open Funding Gaps, Repayments and upcoming obligation due dates.
- [ ] `MW-211` Display recent Income, Expense and Transfer activity.
- [ ] `MW-212` Display Actual Balance as unknown/unverified when not confirmed; never as zero.
- [ ] `MW-213` Test dashboard totals do not double-count Source balances and Wallet allocations.

---

# Phase 7 — Category import/export and MixCode integration

**Goal:** Reduce manual reference-data entry without importing or inventing financial activity.

**References:** MVP Workflows sections 12–13; Project Overview category/MixCode decisions; ERD sections 5 and 12; Financial Invariants sections 6–7.

## 7.1 XLSX category import/export

### T7.1 — Implement the approved workbook format
- [ ] `MW-214` Define exact workbook columns and Income/Expense sheet names from the approved decision log.
- [ ] `MW-215` Export active Income and Expense category trees into one workbook.
- [ ] `MW-216` Validate corrupt files, unsupported sheets, empty sheets and duplicate headers.
- [ ] `MW-217` Detect one valid header row while allowing approved introductory rows and formatting-only blank rows.
- [ ] `MW-218` Validate names, type, level, parent, description, color and order per the decision log.
- [ ] `MW-219` Build read-only preview separating valid, skipped and conflicting rows with reasons.
- [ ] `MW-220` Apply duplicate/parent-conflict rules and create missing parents only where allowed.
- [ ] `MW-221` Confirm import atomically for the selected sheet/type only.
- [ ] `MW-222` Test malformed workbook, headers, blank rows, duplicates, parent conflict and atomic confirmation.

## 7.2 MixCode Clients and Projects synchronization

### T7.2 — Implement reference-only integration
- [!] `MW-223` Confirm MixCode endpoint, authentication, stable external IDs and field contract before implementing the connector.
- [ ] `MW-224` Create integration connection/settings schema; never store secrets in plain text or audit logs.
- [ ] `MW-225` Create external Client/Project reference tables with provider + external ID uniqueness.
- [ ] `MW-226` Implement idempotent upsert for Clients and Projects only.
- [ ] `MW-227` Preserve historical transaction name snapshots when current reference names change.
- [ ] `MW-228` Archive deleted/inactive remote references while retaining historical links.
- [ ] `MW-229` Resolve Client automatically when Project is selected; allow Project without Client, reject standalone Client link.
- [ ] `MW-230` Implement daily scheduled sync and manual Sync Now using the same pipeline.
- [ ] `MW-231` Implement bounded retries and visible terminal failure state.
- [ ] `MW-232` Create sync run/log records with created/updated/skipped/failed counts and timestamps.
- [ ] `MW-233` Build sync status page with last success, next run, counts, errors and retry.
- [ ] `MW-234` Ensure sync never creates or modifies financial Transactions or Journal Entries.
- [ ] `MW-235` Test duplicate runs, retries, changed names, archived references, Project/Client resolution and no financial side effects.

---

# Phase 8 — Audit, security, backup and production readiness

**Goal:** Protect financial history and prove the application can be operated and recovered.

**References:** Backup and Disaster Recovery; MVP Workflows sections 15–17; Financial Invariants sections 7–9.

## 8.1 Audit log

### T8.1 — Implement append-only administrative audit
- [ ] `MW-236` Create Audit Log schema with actor, action, subject, timestamp and old/new values where applicable.
- [ ] `MW-237` Write audit events atomically with user, permission, Owner, Wallet, Financial Source and category changes.
- [ ] `MW-238` Prevent ordinary application users from editing or deleting audit history.
- [ ] `MW-239` Exclude passwords, tokens, secrets and unnecessary sensitive payloads from audit records.
- [ ] `MW-240` Build authorized audit history views and filters.
- [ ] `MW-241` Test atomic audit creation, append-only behavior and sensitive-field exclusion.

## 8.2 Security and data integrity

### T8.2 — Verify application-wide access and input safety
- [ ] `MW-242` Review every read/write route and Action for Workspace membership and policy enforcement.
- [ ] `MW-243` Verify composite foreign keys/constraints prevent cross-Workspace relationships.
- [ ] `MW-244` Protect attachments and exports with authorization and private storage.
- [ ] `MW-245` Review validation, mass assignment, CSRF, session, rate limiting and secret management.
- [ ] `MW-246` Verify logs never expose credentials, tokens or unnecessary sensitive financial payloads.
- [ ] `MW-247` Test direct URL access, forged IDs, cross-Workspace IDs, duplicate requests and unauthorized exports.
- [ ] `MW-248` Verify at least one active administrator remains after every user-management operation.

## 8.3 Backup and restore

### T8.3 — Implement a practical Hostinger-compatible backup process
- [!] `MW-249` Inspect the actual Hostinger plan's database backup frequency, retention, export and restore capabilities.
- [!] `MW-250` Verify scheduled tasks/Cron, command execution limits and off-host storage availability.
- [ ] `MW-251` Document the MVP backup method using verified capabilities only; do not assume binary logs or point-in-time recovery.
- [ ] `MW-252` Include database and private attachments in backup scope.
- [ ] `MW-253` Protect backup files and credentials; add off-host copy only after selecting a supported destination.
- [ ] `MW-254` Create an isolated-environment restore runbook.
- [ ] `MW-255` Perform a restore drill and run journal, source-wallet, Goal, obligation, attachment and foreign-key checks.
- [ ] `MW-256` Record achieved restore duration and data-loss window; do not claim RPO/RTO before measurement.

## 8.4 Deployment and release

### T8.4 — Prepare a controlled production release
- [!] `MW-257` Verify PHP 8.4+ and Laravel 13 requirements against the actual Hostinger plan.
- [ ] `MW-258` Document production environment variables, app key, DB credentials, storage permissions and web root requirements.
- [ ] `MW-259` Define deployment steps for safe migrations and frontend asset builds before traffic switches.
- [ ] `MW-260` Define backup-before-deploy and rollback procedures for application/schema changes.
- [ ] `MW-261` Verify scheduler/queue behavior using only facilities available on the hosting plan.
- [ ] `MW-262` Run production-like smoke tests for login, permissions, Income, Expense, Transfer, reports and backup health.
- [ ] `MW-263` Complete MVP acceptance gates and the Financial Core Definition of Done.
- [ ] `MW-264` Record known limitations, recovery instructions and first post-release maintenance checklist.

**MVP release gate:** No real financial use until the financial-core gate, MVP acceptance gates, authorization checks and a successful restore drill are complete.

---

# Open decisions and explicit blockers

These items require real-world information or an explicit product decision. Do not invent answers.

| ID | Missing decision/evidence | Why it matters | Unblocks |
|---|---|---|---|
| `MW-051` | Can members see all Owners/Wallets, or should visibility be restricted by Owner? | Hamza's future access must not expose Alaa's personal funds unintentionally. | Owner/Wallet authorization and Hamza onboarding |
| `MW-223` | Confirm MixCode integration endpoint, authentication, stable IDs and field contract. | Connector must not be built against guessed fields or credentials. | MixCode sync |
| `MW-249`–`MW-250` | Verify Hostinger backup, Cron, execution and storage capabilities. | Operational design must reflect actual plan support. | Backup automation |
| `MW-257` | Verify PHP 8.4+ and Laravel 13 support on the selected Hostinger plan. | Determines deployment feasibility. | Production deployment |

## Deferred beyond MVP

- Native Android/iOS application.
- Multiple currencies and FX conversion.
- Bank and e-wallet API synchronization.
- Automatic Income distribution rules or percentages.
- Full ERP, statutory accounting and tax reporting.
- Advanced forecasting and automated financial advice.
- Multi-Workspace SaaS administration.

## Completion rule

When a task is finished:
1. Update its subtask status in this file.
2. Add/update the feature document required by `.ai/guidelines/feature_docs.md`.
3. Add Pest tests and run targeted tests.
4. Run the full required check set at the relevant phase/release gate.
5. Record real blockers or changed decisions here; do not maintain a second tracker.
