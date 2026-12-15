# MixWallet — Migration Blueprint and Database Constraints

**Version:** 1.0  
**Date:** 2026-11-22  
**Status:** Schema implementation blueprint; stack/provider choices are intentionally deferred to the later stack review.  
**Currency:** EGP in MVP.

This document translates the approved ERD and Posting Matrix into a safe migration order, key constraints, indexes, and database-versus-application validation boundaries. It does not introduce new product decisions.

---

# 1. Migration principles

1. Build the schema in dependency order; never create a financial table before its referenced Workspace and identity tables.
2. Every tenant-owned table includes `workspace_id`.
3. Use composite unique keys and foreign keys to enforce Workspace scope at the database boundary.
4. Use restrictive foreign keys for financial history. Do not cascade-delete transactions, journal entries, journal lines, parties, sources, wallets, or audit records.
5. Use integer minor units (`BIGINT`) for all amounts. Reject zero/negative transaction amounts; reversal lines use inverted debit/credit sides, not negative amounts.
6. Add database CHECK constraints for row-level rules. Aggregate rules require locked application transactions because MySQL CHECK constraints cannot safely enforce sums across rows.
7. Keep financial event history immutable. Mutable cached balances are projections only and must be rebuildable.
8. Create indexes from actual access patterns: workspace lists, source/wallet history, transaction dates, category selection, open obligations, sync runs, and audit history.
9. Use deterministic lock ordering in every multi-entity financial action.
10. All migrations must be reversible for schema rollback, but rollback must never delete or rewrite posted business history in a live database.

---

# 2. Ordered migration groups

## Group A — Workspace and access

1. `workspaces`
2. `users` (extend the framework user table; do not create a duplicate)
3. `workspace_members`
4. roles and permissions tables
5. authentication/session tables required by the selected stack

Key constraints:
- Unique `workspace_members(workspace_id, user_id)`.
- Composite unique `workspaces(id)` is the root of tenant FKs.
- A user can have only one membership row per Workspace.
- Membership deactivation does not delete the user or their audit history.
- Enforce at least one active administrator in the user-management Action under a Workspace lock; this is an aggregate invariant, not a simple CHECK.

## Group B — Unified Party identity and roles

1. `parties`
2. `owners`
3. `external_parties`

Constraints:
- Unique `parties(workspace_id, id)`.
- Unique `parties(workspace_id, normalized_identity_key)` only if the application has a reliable identity key; do not infer identity solely from a matching display name.
- Unique `owners(workspace_id, party_id)`.
- Unique `external_parties(workspace_id, party_id)`.
- Both role tables reference the same Party; this permits one person/organization to carry both roles without duplicate identity records.
- Owner and External Party are not interchangeable in financial FK fields.

## Group C — GL accounts and Financial Sources

1. `ledger_accounts`
2. `financial_sources`

Constraints:
- Unique `ledger_accounts(workspace_id, code)`.
- Unique `financial_sources(workspace_id, ledger_account_id)`.
- A Financial Source must have one Owner and one dedicated GL account.
- A GL account may be linked to at most one Financial Source.
- Use stable account groups: Assets 1xxx (Banks 11xx, E-Wallets 12xx, Cash 13xx, Other Sources 19xx), Liabilities 2xxx, Equity 3xxx, Income 4xxx, Expenses 5xxx. Generate each Financial Source leaf code sequentially beneath its immutable type parent; never renumber or reuse an archived code.
- Financial Source creation and its GL account creation/link happen in one DB transaction.
- Source type is immutable after creation.
- Type-specific fields:
  - bank_account: optional bank_name and bank_last_four.
  - e_wallet: optional provider_name and phone_number.
  - cash: optional cash_location.
  - other: optional other_description.
- A CHECK may reject invalid four-digit bank suffix values and invalid type values. Cross-field requirements are also validated by the source Action.
- Prevent archive while source Book Balance is non-zero; calculate from posted Journal Lines under a source lock.

## Group D — Wallets, projects, categories

1. `projects`
2. `wallets`
3. `transaction_categories`

Constraints:
- Unique `wallets(workspace_id, id, owner_id)` to support a composite FK from Journal Lines.
- Wallet has exactly one Owner and no direct Financial Source FK.
- Optional Project FK is workspace-scoped.
- Category unique key: `(workspace_id, type, normalized_name)`; uniqueness spans both parent and child levels for the same movement type.
- Category parent FK is workspace-scoped.
- Parent and child must have the same category type; maximum depth is two.
- A child cannot be moved or converted into a parent after creation.
- Active status and archive timestamp must be consistent.
- Category tree archive/restore and type change are atomic multi-row operations.

## Group E — Transaction headers and typed details

1. `transactions`
2. `income_allocations`
3. `transfers`
4. `transfer_wallet_allocations`
5. `allocation_movements`
6. `transaction_reversals`
7. `transaction_attachments`

Constraints:
- Unique `transactions(workspace_id, idempotency_key)` when idempotency_key is not NULL.
- Positive `amount_minor`; supported type enum/check including `opening_balance` for controlled source initialization.
- Income and Expense require an active category of the matching type and their required Owner/Wallet/Source fields.
- Transfer requires one `transfers` detail row and no Income/Expense category.
- `income_allocations` unique per `(workspace_id, income_transaction_id, wallet_id)`.
- Income allocation amount is positive; destination Wallet and Owner are consistent; sum does not exceed gross Income.
- A generated normalized destination key or equivalent unique strategy must prevent duplicate Wallet destinations, including any nullable-key edge cases.
- `transfers` source and destination are distinct, same Owner, same currency.
- `transfer_wallet_allocations` amounts are positive; each destination Wallet appears once; one Unallocated row maximum; sum equals Transfer amount. The same split is posted on both source and destination GL accounts.
- `allocation_movements` links the exact posted allocation Transaction and Journal Entry, and stores from/to Wallet IDs plus from/to allocation buckets. It must not FK to source_allocations projection rows.
- `transaction_reversals` is the sole canonical mapping between original and reversal Transactions/Journal Entries, stores the amount and reason, and prevents a reversal Transaction from being linked to multiple originals. Do not duplicate reversal IDs/reason fields on Transactions or Journal Entries.
- Cumulative reversed amount cannot exceed the original amount; enforce with a locked Reversal Action.
- Attachments reference a Transaction and never control the financial posting.

## Group F — Journal and balance projections

1. `journal_entries`
2. `journal_lines`
3. `source_allocations` (rebuildable projection only)
4. `provenance_lots`
5. `transfer_provenance_allocations`

Constraints:
- Unique `journal_entries(workspace_id, entry_number)`.
- Every Journal Entry links to a Transaction, including controlled `opening_balance` Transactions; Journal Entry currency is fixed at creation.
- Every Journal Line inherits the Entry currency; no mixed-currency lines in one entry.
- Positive integer debit/credit values; exactly one side positive per line.
- Source-account line must reference the exact GL account linked to that Financial Source.
- Add `allocation_bucket`: `allocated | unallocated | not_applicable`.
- For a source-account line:
  - allocated: `financial_source_id`, `owner_id`, and `wallet_id` are required.
  - unallocated: `financial_source_id` required; `owner_id` and `wallet_id` are NULL.
- For a non-source account line: `allocation_bucket=not_applicable`; do not populate Wallet dimension for Wallet Balance calculations.
- Composite FK `(workspace_id, wallet_id, owner_id)` references `wallets(workspace_id, id, owner_id)`.
- Composite FK `(workspace_id, financial_source_id, ledger_account_id)` references the source's unique source/account tuple.
- Journal Entry debit/credit equality is aggregate; enforce inside Posting Service before commit and test it. Never rely on a row-level CHECK for this.
- Journal Lines are immutable after Posting.
- `source_allocations` is a rebuildable projection keyed by source + allocation bucket + Wallet. It is updated only by the projection/rebuild service; no financial use case writes it as source of truth. Use a generated normalized key (for example, wallet ID or a reserved sentinel for Unallocated) to enforce one Unallocated row because MySQL UNIQUE indexes allow multiple NULL values.
- `provenance_lots.remaining_amount_minor` is also a rebuildable tracking projection; provenance allocations cannot exceed the remaining amount and must be validated under locks.

## Group G — Goals and obligations

1. `goals`
2. `goal_movements`
3. `funding_gaps`
4. `receivables`
5. `payables`
6. `debts`
7. `repayments`

Constraints:
- Goal movements have positive amounts and a valid type.
- Fund/release movements do not have a cash Journal Entry; spend movements must reference an Expense Transaction.
- Funding Gap unique per `(workspace_id, expense_transaction_id, goal_id)`.
- Funding Gap amount and repayments are non-negative; outstanding amount is a projection of original gap minus posted repayments/reversals.
- Receivable/Payable/Debt have positive principal amount and one currency.
- Repayment has exactly one non-NULL obligation FK among Funding Gap, Debt, Receivable, Payable. Use a CHECK plus four real foreign keys; avoid an unvalidated polymorphic string reference.
- Repayment Transaction is unique to prevent one cash Transaction being applied twice.
- Cumulative repayments cannot exceed outstanding obligation; enforce under obligation row lock.
- Add originating recognition Transaction/Journal Entry references to Receivable and Payable so settlement does not recognize Income/Expense twice.
- Due Date belongs to the obligation; optional repayment due-date snapshot may be stored only if required for historical display.

## Group H — Reconciliation, integrations, audit

1. `account_reconciliations`
2. `account_reconciliation_items`
3. `external_clients`
4. `external_projects`
5. `integration_connections`
6. `integration_sync_runs`
7. `integration_sync_logs`
8. `audit_logs`

Constraints:
- Reconciliation unique policy should prevent overlapping open reconciliation sessions for the same source/statement period.
- Unexplained differences remain review items and do not post to GL; reconciliation item amount may be NULL when no reliable amount is known.
- External references unique by `(workspace_id, provider, external_id)`. An external Project may have a NULL Client reference if the source system has no Client attached; a transaction can still link the Project, but a Client cannot be selected independently.
- Sync runs/logs are idempotent; retry attempts are bounded.
- Sync tables cannot create or mutate financial Transactions/Journal Entries.
- Audit Logs are append-only; no cascade delete.
- Audit Logs store actor, event, subject, old/new values, and timestamp; never store passwords, secrets, access tokens, or sensitive authentication payloads.
- Audit insertion for critical administrative changes occurs in the same transaction as the change.

---

# 3. Required indexes

Use these as the initial index set; confirm query plans against real data volume after implementation.

| Table | Index |
|---|---|
| workspace_members | UNIQUE (workspace_id, user_id) |
| parties | (workspace_id, name), optional normalized identity unique |
| owners | UNIQUE (workspace_id, party_id) |
| external_parties | UNIQUE (workspace_id, party_id) |
| financial_sources | UNIQUE (workspace_id, ledger_account_id), (workspace_id, owner_id, is_active) |
| wallets | (workspace_id, owner_id, is_active), UNIQUE (workspace_id, id, owner_id) |
| projects | (workspace_id, is_active), UNIQUE external reference |
| transaction_categories | UNIQUE (workspace_id, type, normalized_name), (workspace_id, parent_id, sort_order) |
| transactions | UNIQUE idempotency key per Workspace, (workspace_id, occurred_at, id), (workspace_id, type, occurred_at), (workspace_id, financial_source_id, occurred_at), (workspace_id, wallet_id, occurred_at), (workspace_id, project_id, occurred_at) |
| income_allocations | UNIQUE (workspace_id, income_transaction_id, wallet_id), (workspace_id, owner_id) |
| transfers | UNIQUE transaction_id, (workspace_id, from_financial_source_id), (workspace_id, to_financial_source_id) |
| transfer_wallet_allocations | (workspace_id, transfer_id), (workspace_id, wallet_id), unique normalized Wallet/bucket key per transfer |
| allocation_movements | (workspace_id, financial_source_id, created_at), UNIQUE journal_entry_id |
| transaction_reversals | UNIQUE reversal_transaction_id, (workspace_id, original_transaction_id, created_at) |
| journal_entries | UNIQUE (workspace_id, entry_number), (workspace_id, transaction_id), (workspace_id, occurred_at, id) |
| journal_lines | (workspace_id, ledger_account_id, journal_entry_id), (workspace_id, financial_source_id, journal_entry_id), (workspace_id, wallet_id, journal_entry_id), (workspace_id, project_id, journal_entry_id), (workspace_id, party_id, journal_entry_id) |
| source_allocations | UNIQUE generated logical projection key, (workspace_id, financial_source_id) |
| goal_movements | (workspace_id, goal_id, wallet_id, occurred_at) |
| funding_gaps | UNIQUE (workspace_id, expense_transaction_id, goal_id), (workspace_id, status) |
| repayments | UNIQUE transaction_id, indexes for each obligation FK |
| receivables / payables / debts | (workspace_id, status, due_date), (workspace_id, external_party_id) |
| account_reconciliations | (workspace_id, financial_source_id, statement_at), (workspace_id, status) |
| integration_sync_runs | (workspace_id, connection_id, started_at), (workspace_id, status) |
| integration_sync_logs | (workspace_id, sync_run_id, status), (workspace_id, external_id) |
| audit_logs | (workspace_id, created_at, id), (workspace_id, subject_type, subject_id, created_at), (workspace_id, actor_user_id, created_at) |

Do not add every conceivable index before query evidence. Avoid redundant indexes where a left-prefix index already satisfies the access path.

---

# 4. Database constraints versus application invariants

| Rule | Database | Application / transaction |
|---|---|---|
| Workspace FK scope | Composite FK | Also authorize actor |
| Unique external ID | UNIQUE | Idempotent upsert |
| Positive amount | CHECK | Domain validation |
| One debit/credit side | CHECK | Posting builder |
| Entry balance | Not row-level CHECK | Sum all lines before commit |
| Income allocation total <= Income | Not aggregate CHECK | Lock Income; validate sum |
| Transfer allocation sum = Transfer | Not aggregate CHECK | Lock Transfer; validate sum |
| Wallet balance >= 0 | Not aggregate CHECK | Lock affected Wallet/source; recompute after lock |
| Source balance >= 0 | Not aggregate CHECK | Lock Financial Source; recompute after lock |
| Goal gap totals equal excess | Not aggregate CHECK | Lock Expense/Goals/Wallet; validate exact sum |
| Repayment total <= obligation | Not aggregate CHECK | Lock obligation; validate cumulative amount |
| Last active admin | Not CHECK | Lock Workspace membership/admin set |
| Category max depth two | Limited FK/CHECK | Category service validates parent depth/type |
| Audit in same transaction | Transactional insert | Audit service called by admin Action |
| Reversal cumulative <= original | Not aggregate CHECK | Lock original Transaction; validate unreversed amount |

The application must not replace database constraints with only front-end validation. The UI can guide users, but authoritative validation belongs in server-side Actions and database constraints.

---

# 5. Required indexes and locks for financial posting

Every posting Action must use a documented lock set and order:

1. Workspace row (only if Workspace-wide aggregate rule applies).
2. Financial Source rows sorted by ID.
3. Wallet rows sorted by ID.
4. Goal rows sorted by ID.
5. Receivable/Payable/Debt/Funding Gap rows sorted by ID.
6. Original Transaction/Journal Entry rows for reversals.
7. Relevant projection rows only after locking authoritative ledger dimensions.

Never lock the same set in a different order between Expense, Transfer, Allocation, Goal Spend, and Reversal paths.

After lock acquisition:
- Re-read balances from posted Journal Lines (or a verified projection with ledger-version consistency).
- Validate the whole resulting state.
- Insert all immutable records.
- Update projections in the same transaction or through a transactional outbox/rebuildable projector with a reliable version watermark.
- Commit.
- Dispatch external events after commit.

---

# 6. Migration and schema verification checklist

- [ ] Every Workspace-owned table has a Workspace FK and required composite scope constraints.
- [ ] All financial amounts use BIGINT minor units.
- [ ] No floating point financial columns.
- [ ] All transaction types and statuses have explicit allowed values.
- [ ] All FKs use RESTRICT/NO ACTION for financial history.
- [ ] Unique indexes exist for idempotency and external references.
- [ ] Source GL account one-to-one is enforced.
- [ ] Wallet Owner composite FK is enforced.
- [ ] Journal source/account composite FK is enforced.
- [ ] Journal Line allocation bucket constraints are enforced.
- [ ] Repayment exactly-one-obligation constraint is enforced.
- [ ] Reversal link and cumulative amount validation are implemented.
- [ ] Category name normalization and tree rules are implemented.
- [ ] Aggregate invariants are implemented under row locks.
- [ ] Projection tables can be rebuilt from immutable history.
- [ ] Fresh migration and rollback are tested on an empty database.
- [ ] Upgrade migration is tested on representative existing data.
- [ ] Restore drill passes the Financial Invariants test plan.

---

# 7. Explicitly deferred until the stack review

This schema blueprint intentionally does not select or approve:
- Laravel/PHP version.
- Frontend framework or UI component library.
- Queue/cache provider.
- Hosting provider and production topology.
- Object storage provider.
- Monitoring/error tracking vendor.
- Deployment and CI/CD provider.

Those choices must be reviewed after the product/domain model, Posting Matrix, and financial test requirements are stable. This avoids selecting tools before knowing the actual constraints they must satisfy.
