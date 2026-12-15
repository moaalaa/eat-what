# MixWallet — Financial Invariants, Concurrency and Test Plan

**Version:** 1.0  
**Date:** 2026-11-22  
**Status:** Implementation-ready test specification.  
**Test framework target:** Pest.

This document turns the approved financial and operational rules into testable invariants. It does not select or reopen the application technology stack.

---

# 1. Test layers

| Layer | What it proves | Examples |
|---|---|---|
| Unit | Deterministic calculations and validators | amount totals, category hierarchy, posting template |
| Feature | Full application use cases and database effects | create Income, Expense, Transfer, Goal Spend |
| Integration | Database constraints and external boundaries | FK scope, unique keys, MixCode sync |
| Concurrency | Correctness under simultaneous requests | double spend, duplicate posting, competing allocations |
| Recovery | History can rebuild balances after failure | projection rebuild, backup restore validation |
| Authorization | User cannot cross permissions or Workspace boundary | audit, self-disable prevention, last-admin guard |

Financial tests must use the production database engine and version for constraints and locking behavior. SQLite-only success is not sufficient evidence for MySQL locking and CHECK/unique behavior.

---

# 2. Global financial invariants

These assertions must be reusable test helpers and run after every financial feature scenario.

## 2.1 Journal integrity

- Every posted Journal Entry has at least two lines.
- Total debit equals total credit per entry and currency.
- Every line has non-negative integer minor-unit values.
- A line cannot have both debit and credit positive.
- A line must have exactly one positive side.
- All referenced accounts and dimensions belong to the same Workspace.
- Posted lines cannot be updated or deleted through application services or database access paths used by the application.
- Reversal entries link to an existing posted entry and invert its amounts.

## 2.2 Source and Wallet integrity

For each Financial Source:

`BookBalance(source) = SUM(debit - credit) on its source GL account`

For each Wallet:

`WalletBalance(wallet) = SUM(debit - credit) on all Financial Source GL lines carrying that wallet_id`

For each source:

`BookBalance = SUM(allocated Wallet balances funded by source) + UnallocatedBalance`

Across the Workspace:

`SUM(source Book Balances) = SUM(Wallet balances) + SUM(Unallocated balances)`

- Wallet Balance cannot be negative.
- Source Book Balance cannot be negative.
- Unallocated Balance cannot be negative.
- A Financial Source cannot be archived unless its Book Balance is exactly zero and there are no unresolved source-bound operations.
- Cached balances must equal values rebuilt from Journal Lines.

## 2.3 Goal integrity

- Reserved Balance equals the sum of active Goal fund movements minus releases and spends, adjusted only by explicit correction movements.
- Free Balance equals Wallet Balance minus Reserved Balance.
- Free Balance may become negative only by the exact confirmed Funding Gap when reserved funds are used for a non-Goal Expense; Wallet Balance itself must never become negative.
- Goal funding cannot exceed Free Balance unless the user explicitly confirms the reserved-funds exception.
- Goal funding and release do not change Wallet Balance or Journal totals.
- Goal spend creates exactly one Expense and one linked Goal spend movement.
- If an Expense uses reserved funds, selected Funding Gaps sum exactly to the amount above Free Balance.
- Funding Gap amount cannot exceed the affected Goal's reserved contribution from that Wallet.
- Repayment totals cannot exceed the linked Funding Gap or obligation.

## 2.4 Transaction integrity

- Income has one receiving Wallet and one Financial Source.
- Income distribution destinations are active Wallets owned by Owners other than the receiving Wallet Owner.
- The same destination Wallet cannot appear twice in one Income.
- Distribution sum cannot exceed gross Income.
- Expense has exactly one Owner, Wallet, Financial Source, and active Expense category.
- Expense Wallet Owner equals Expense Owner; Financial Source Owner may differ.
- Transfer sources differ, share one Owner and one currency, and preserve Wallet/Unallocated splits.
- No Transfer is reported as Income or Expense.
- A fee is posted exactly once.
- No transaction is editable/deletable after posting.
- All posted amounts are positive integer minor units.

## 2.5 Workspace and identity integrity

- No record can reference an entity from another Workspace.
- Party identity is unique per Workspace; Owner and External Party are role records over the same Party.
- Disabling a user does not delete or detach their historical records.
- The current user cannot disable their own account.
- The last active administrator cannot be disabled or stripped of the required admin role.
- Audit events record actor, time, event, subject, and old/new values where applicable.

---

# 3. Posting scenario tests

Each scenario should assert the Transaction, detail rows, Journal Entry, Journal Lines, resulting balances, and audit event where required.

| Scenario | Setup and action | Required assertions |
|---|---|---|
| Opening source | Post confirmed 50,000 split across two Wallets and Unallocated | Source = 50,000; Wallets + Unallocated = 50,000; opening entry balanced |
| Basic Income | Receive 12,000 into one Wallet | Source +12,000; Wallet +12,000; Income recognized once |
| Distributed Income | Receive 20,000; allocate 7,000 and 3,000 to other Owners' Wallets | Wallets +10,000/+7,000/+3,000; source +20,000; income remains 20,000 |
| Duplicate destination | Add same destination Wallet twice | Validation rejects; no rows or ledger effects |
| Same Owner destination | Choose Wallet belonging to receiving Owner | Validation rejects |
| Inactive destination | Choose archived/inactive Wallet | Validation rejects |
| Distribution over total | Allocate more than gross Income | Validation rejects; no partial commit |
| Collection fee | Gross 10,000, withheld 250, deposit 9,750 | Source +10,000 from Income then -250 from separate Fee Expense = net +9,750; revenue 10,000; fee expense 250; two linked Transactions/Journal Entries; no second fee deduction |
| Fee wallet insufficient | Fee allocation would make Wallet negative | Validation rejects atomically |
| Basic Expense | Pay 1,500 from a source using a different Owner's Wallet | Source -1,500; selected Wallet -1,500; expense 1,500 |
| Expense split across sources | One invoice paid from two sources | Two Expense transactions; shared reference; each source reduced once |
| Fixed bank fee | Post recurring 100 fee | Source and selected Wallet -100; Expense +100 |
| Transfer | Move 4,000 between same-Owner sources | Source A -4,000; source B +4,000; total source cash and Wallet totals unchanged |
| Transfer fee | Transfer plus fee | Transfer neutral; selected source/Wallet reduced by fee only |
| Transfer split | Source amount belongs to multiple Wallets and Unallocated | Destination preserves exact split |
| Internal Wallet allocation | Move 2,000 between Wallets in one source | Source total unchanged; source Wallet -2,000; destination Wallet +2,000 |
| Unallocated assignment | Move 1,200 from Unallocated to a Wallet | Unallocated -1,200; Wallet +1,200; source unchanged |
| Receivable recognition | Recognize 8,000 due | AR +8,000; Revenue +8,000; no cash/Wallet increase |
| Receivable collection | Collect 8,000 later | Source and selected Wallet +8,000; AR -8,000; no new Revenue |
| Payable recognition | Recognize 3,000 expense payable | Expense/asset +3,000; AP +3,000; no cash decrease |
| Payable payment | Settle 3,000 | AP -3,000; source and Wallet -3,000; no duplicate Expense |
| Loan receipt | Receive 10,000 loan | Source and Wallet +10,000; Loan Payable +10,000; no Income |
| Principal repayment | Pay 2,000 principal | Source and Wallet -2,000; Loan Payable -2,000; no Expense |
| Interest payment | Pay 100 interest with principal | Interest Expense 100, principal reduced separately |
| Goal fund | Reserve 1,000 | Reserved +1,000; Free -1,000; Wallet and Source unchanged |
| Goal release | Release 400 | Reserved -400; Free +400; Wallet and Source unchanged |
| Goal spend | Spend 600 from Goal | Expense and cash decrease once; Goal spend 600 |
| Spend within Free | Expense <= Free Balance | Success without Funding Gap |
| Spend reserved | Expense exceeds Free but not Wallet total | Confirmation required; selected gaps sum exact excess; reservations retained |
| Gap over-selection | Selected Goal impact exceeds excess | Validation rejects |
| Gap under-selection | Selected Goal impact below excess | Validation rejects |
| Goal contribution exceeded | Selected impact exceeds reserved contribution | Validation rejects |
| Partial repayment | Repay part of a Funding Gap | Outstanding amount reduced by exact payment |
| Duplicate repayment | Retry same repayment request | One repayment and one cash posting only |
| Reconciliation difference | Import/enter unexplained statement difference | Review item only; no ledger effect |
| Confirmed adjustment | Confirm cause and post adjustment | Balanced entry and linked reconciliation item |
| Full reversal | Reverse an unused Expense | Original unchanged; inverse entry; net financial effect zero |
| Partial reversal | Reverse part of a divisible Expense | Cumulative reversal <= original; residual remains |
| Reverse used event | Try to reverse Income already consumed by later allocations/spend | Dependency workflow required; direct reversal blocked |
| Archived source | Archive source with non-zero Book Balance | Rejected |
| Archived Wallet | Archive Wallet with history | History remains; no new posting; warnings shown |

---

# 4. Concurrency and idempotency tests

These tests require separate database connections/processes and the actual production database engine.

## 4.1 Concurrent Expense

Initial Wallet Balance = 1,000. Two requests simultaneously attempt Expense of 700.

Expected:
- Exactly one succeeds.
- The other fails after acquiring the lock and re-reading the balance.
- Final Wallet Balance = 300.
- No negative source or Wallet balance.
- Exactly one posted Expense and Journal Entry.

## 4.2 Concurrent allocation

Initial source Unallocated = 1,000. Two requests simultaneously allocate 800 to different Wallets.

Expected:
- At most one succeeds.
- Final Unallocated = 200 if one succeeds, otherwise 1,000.
- No duplicate/overdrawn allocation.
- The source Book Balance remains unchanged.

## 4.3 Duplicate HTTP submission

Send the same idempotency key and same payload twice.

Expected:
- One Transaction, one posting result, and one set of detail rows.
- The second request returns the original result or a deterministic duplicate response.
- Same key with a different payload is rejected.

## 4.4 Queue/job retry

Force a job to fail after database commit but before acknowledging completion, then retry it.

Expected:
- Unique event/idempotency key prevents a second financial posting.
- After-commit external work is independently retryable.
- No remote request is made before commit.

## 4.5 Deadlock and lock ordering

Run opposing transfers and expenses concurrently.

Expected:
- All code paths acquire locks in the same deterministic order (Workspace, source IDs ascending, Wallet IDs ascending, Goal IDs ascending, then obligation rows).
- Deadlock retries are bounded.
- A retried transaction revalidates balances and idempotency.
- No partial detail rows remain after rollback.

---

# 5. Reversal and dependency tests

- Reversing a transaction creates a new immutable reversal transaction and journal entry.
- The reversal amount cannot exceed the unreversed amount.
- Reversing a Transfer restores the source/destination balances and preserves the same Wallet split in reverse.
- Reversing an Expense linked to a Goal restores the Wallet balance and creates the correct Goal correction/release without deleting history.
- Reversing an Income with allocations reverses the allocation movements and Income effect together.
- If a later Expense or Transfer consumes part of the original allocation, reversal is blocked until dependent effects are handled.
- A reversal cannot be reversed by editing its status; a new correcting event is required.
- Reversal reason, actor, timestamp, original Transaction, and original Journal Entry are mandatory.

---

# 6. Category tests

- Income and Expense categories are separate trees.
- Only active categories can be selected for new transactions.
- Each Income/Expense has exactly one category of the matching type.
- Maximum depth is two: parent and direct child.
- A parent can be selected even when it has children.
- A child cannot be moved to another parent or changed to a parent after creation.
- Renaming an in-use category changes its displayed name historically; no old-name snapshot is kept.
- Names are unique across the entire list of a transaction type after normalization.
- Archiving an in-use category or a parent with any used child is rejected.
- Parent archive/restore operates atomically on the appropriate tree members.
- Copying copies only active categories from the full tree, with new IDs and no transactions.
- XLSX import preview is read-only; each import action processes one selected sheet/type (Income or Expense), and confirm applies valid rows atomically or follows the documented row-skip rules.
- Import/export uses one workbook with Income and Expense sheets and the exact approved columns.
- Malformed files, duplicate headers, empty sheets, invalid levels/types, and invalid colors/order values follow the documented import policy.

---

# 7. Users, audit, and integration tests

## Users and permissions

- User with manage-users permission can update other users' permissions and their own permissions.
- A user cannot disable their own account.
- A user cannot disable the last active administrator.
- Disabled user cannot authenticate or perform new operations.
- Re-enabled user retains prior permissions.
- All permission and activation changes create Audit Logs with actor and old/new values.
- Audit Logs cannot be edited or deleted by ordinary application roles.

## Audit Log

Assert audit entries for:
- User creation, role/permission changes, disable and re-enable.
- Wallet rename and archive/restore.
- Owner archive/restore.
- Financial Source data changes and archive attempts.
- Category create, rename, archive, restore, reorder, copy, import.
- Integration settings and manual Sync Now.
- Important security and administrative settings.

Never log secrets, access tokens, passwords, or raw authentication credentials.

## MixCode synchronization

- Only Clients and Projects are synchronized; no invoices, payments, or financial transactions are imported.
- Daily sync and manual Sync Now use the same idempotent upsert pipeline.
- Provider + external ID is unique within the Workspace.
- Updated names refresh current reference data but do not change historical transaction snapshots.
- Deleted/inactive external records are archived locally and hidden from new selections.
- Existing transaction links remain valid.
- Project selection resolves its Client automatically.
- Client cannot be linked to a transaction without a Project.
- Temporary failures retry a bounded number of times; exhausted failures are visible in the sync page.
- A duplicate sync run cannot create duplicate clients/projects.
- Sync failures never create or modify financial Journal Entries.

---

# 8. Backup, restore, and operational verification

A backup is accepted only if it can be restored and passes all financial integrity tests.

Restore drill:
1. Restore database and attachments to an isolated environment.
2. Run migrations/schema checks without altering restored history.
3. Verify Workspace, users, sources, wallets, transactions, journal entries, goals, debts, receivables, payables, reconciliation, attachments, integration references, and audit logs.
4. Run the global Journal and balance invariants.
5. Rebuild all balance projections from Journal Lines and Goal Movements.
6. Compare rebuilt balances with stored projections.
7. Verify source-to-Wallet-plus-Unallocated reconciliation.
8. Verify no broken foreign keys or duplicate idempotency keys.
9. Record restore duration and data-loss window.
10. Do not reopen production until checks pass.

A green backup job without a successful restore drill is not proof of recoverability.

---

# 9. Definition of Done for the financial core

The financial core is considered complete only when all of the following are true:

- [ ] Posting Matrix scenarios are implemented.
- [ ] Global invariants run in automated tests.
- [ ] Every financial feature has positive, negative, and boundary tests.
- [ ] Concurrency tests pass on the intended production database engine.
- [ ] Idempotency tests cover HTTP retries and job retries.
- [ ] Reversal dependency behavior is implemented and tested.
- [ ] Projection rebuild matches live balances.
- [ ] Audit events are atomic with their administrative changes.
- [ ] Backup restore drill passes the financial validation checklist.
- [ ] No critical or high-severity financial integrity defect remains.

