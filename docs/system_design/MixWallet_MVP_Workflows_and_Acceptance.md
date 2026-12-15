# MixWallet — MVP Workflows and Acceptance Criteria

**Version:** 1.0  
**Date:** 2026-11-22  
**Status:** Product workflow specification derived from approved decisions.  
**Scope:** Internal shared financial tracking Workspace; one Workspace in MVP; EGP only.

This document describes the expected user journeys and acceptance behavior independently of implementation details. The approved frontend foundation is React + TypeScript + Inertia.js with shadcn/ui, Base UI, Tailwind CSS 4, and Lucide React; this does not change the functional acceptance criteria.

---

# 1. Product experience principles

1. The normal user experience is a lightweight daily money tracker, not an accounting ERP.
2. Use plain financial language in normal screens: Income, Expense, Transfer, Wallet, Financial Source, Goal, Due Date, Repayment.
3. Double-entry accounting is an internal correctness mechanism. Users should not need to understand debit/credit to record daily activity.
4. A user should record a normal Income or Expense with only the fields relevant to that event.
5. Show the actual source of money, the internal Owner, and the Wallet as separate concepts; do not collapse them into one selector.
6. Never show a source balance and then add its Wallet allocations to the total again.
7. Historical records remain readable after Owner, Wallet, Financial Source, category, user, or external Project is archived/disabled.
8. Every irreversible financial action shows its effect before confirmation; after posting, correction is through a reversal workflow.
9. Prefer inline validation and helpful explanations over exposing accounting implementation details.
10. The system should work well on mobile-sized screens as well as desktop.

---

# 2. Navigation and primary areas

The MVP navigation is grouped around the daily tasks:

1. **Dashboard** — total cash by source, Wallet balances, Unallocated, reserved amounts, open Funding Gaps, and items needing attention.
2. **Transactions** — Income, Expense, Transfer, Allocation, Adjustments, and transaction history.
3. **Wallets** — Owner Wallets, balances, reserved/free amounts, and Wallet movement history.
4. **Financial Sources** — bank accounts, e-wallets, cash, other; Book Balance and reconciliation.
5. **Goals** — targets, contributions by Wallet, Reserved Balance, due dates, and spending.
6. **People and obligations** — Owners, External Parties, Receivables, Payables, Debts, and Repayments.
7. **Projects** — MixCode Clients/Projects references and project financial summaries.
8. **Categories** — separate Income and Expense trees; copy, reorder, archive/restore, XLSX import/export.
9. **Reports** — source, Owner, Wallet, project, category, Income/Expense, obligations, and reconciliation views.
10. **Settings** — users, permissions, audit log, Workspace settings, integration sync, and backup status where available.

The exact visual navigation order can be adjusted during UI design; the functional areas and access rules are fixed.

---

# 3. Dashboard

Show separate, clearly labeled cards or sections:

- Total Book Balance across Financial Sources.
- Actual Balance status: verified value, unverified, or unknown; never imply Book Balance is Actual Balance.
- Financial Source list with each source's Book Balance and reconciliation status.
- Wallet balances grouped by Owner.
- Unallocated Balance by Financial Source.
- Reserved Balance and Free Balance per Wallet.
- Open Funding Gaps and Repayments.
- Upcoming Receivable/Payable/Debt due dates.
- Recent Income, Expense, and Transfer.
- MixCode sync status and last successful run.

Acceptance:
- Source totals are not added to Wallet totals.
- The dashboard can drill down from a total to its contributing sources, Wallets, and transactions.
- Unknown Actual Balance is not displayed as zero.
- A negative Free Balance caused by confirmed use of reserved money is shown as a Funding Gap warning; Wallet Balance itself cannot be negative.
- The dashboard must not create or modify financial records.

---

# 4. Financial Source management

## Create Financial Source

Required:
- Owner.
- Name.
- Type: bank_account / e_wallet / cash / other.

Optional type-specific fields:
- bank_account: bank name and last four digits.
- e_wallet: provider and phone number.
- cash: cash location/description.
- other: free description.

Behavior:
- The system creates one dedicated GL Asset account and links it atomically.
- The account code is generated automatically from the source type's account group.
- User does not manually create or select a GL account.
- Type cannot be changed after creation.
- Source Owner is the internal attribution Owner, not necessarily the legal account holder.

## Archive Financial Source

- Archive is rejected while Book Balance is not zero.
- User must first record a valid transfer or other financial settlement.
- No automatic zeroing or hidden adjustment is permitted.
- An archived source remains available in historical views and reports, but cannot be selected for new financial transactions.
- Archive does not change the linked GL account or historical Journal Lines.

---

# 5. Owner and Wallet management

## Owner

- Owner is created from a Party identity.
- Owner Type is person / organization / other.
- One Owner can have multiple Wallets and multiple Financial Sources.
- Archive does not delete the Party or historical records.

## Wallet

Create fields:
- Owner.
- Name.
- Type: general / project / purpose / other.
- Optional Project.
- Currency (EGP in MVP).
- Optional icon/color.
- Visibility and active state.

Behavior:
- A Wallet belongs to exactly one Owner.
- A Wallet does not belong to one Financial Source; it can contain funds from multiple sources.
- Wallet Balance is derived from the ledger's source-account lines carrying the Wallet dimension.
- Reserved Balance comes from Goal Movements.
- Free Balance = Wallet Balance - Reserved Balance.
- Archive preserves history and does not clear the balance or open reservations. Show a warning when balance, Goal contribution, or obligation remains.

---

# 6. Income workflow

## Form fields

1. Gross amount.
2. Received Financial Source.
3. Receiving Owner.
4. Receiving Wallet (filtered to the selected Owner).
5. Active Income category (required).
6. Optional Project; Client is derived from the selected Project.
7. Occurred date/time.
8. Optional description/reference/attachments.
9. Optional manual allocation rows.

## Manual allocation rows

Each row:
- Destination Owner.
- Destination Wallet filtered to that Owner.
- Amount.

Rules:
- Allocation is optional; no rows means the entire amount remains assigned to the receiving Wallet.
- Destination Owner must differ from the receiving Wallet Owner.
- Destination Wallet must be active and cannot be the receiving Wallet.
- A destination Wallet cannot appear twice in the same Income.
- Multiple Wallets belonging to the same destination Owner are allowed.
- Sum of allocations cannot exceed gross Income.
- The remainder stays in the receiving Wallet.
- A fee or related Expense may affect the final Wallet balance; the complete resulting state must pass non-negative Wallet/source checks.
- No saved distribution rules or automatic percentages.

## Collection fee

If a provider withheld a fee before depositing cash:
- Record gross Income.
- Record the fee as a separate Expense Transaction linked to the Income.
- Record the fee amount once against the actual Financial Source and the Owner/Wallet selected for the fee.
- The source's net effect is gross Income less fee.
- The fee Expense must not be deducted twice.
- The user may enter the linked fee as part of the same submission flow, but it remains a separate immutable Transaction and Journal Entry.

Acceptance:
- Income and optional fee commit atomically when submitted together.
- Every distribution destination and amount is saved as a historical snapshot.
- Income is recognized once, regardless of the number of destinations.
- All affected balances remain non-negative.

---

# 7. Expense workflow

## Form fields

1. Amount.
2. Expense Owner.
3. Wallet (filtered to selected Owner; exactly one).
4. Financial Source actually paid from (exactly one).
5. Active Expense category (required).
6. Optional Project; Client is derived from Project.
7. Occurred date/time.
8. Optional description/reference/attachments.
9. Optional Goal impact selection when reserved funds are used.

Rules:
- Financial Source selection is independent of Expense Owner/Wallet.
- Financial Source Owner does not have to match Expense Owner.
- Expense Owner must match selected Wallet Owner.
- Each Expense Transaction uses one Financial Source only.
- If one invoice is paid from multiple Financial Sources, create separate Expense Transactions with a shared reference.
- A Project can be selected without selecting a Client separately.
- A Client cannot be linked without a Project.
- A refund to a MixCode Client is a separate Expense linked to the Project; original Income remains unchanged.

## Balance validation

1. Reject if the resulting Wallet Balance would be negative.
2. If Expense <= Free Balance, proceed normally.
3. If Expense exceeds Free Balance but does not exceed Wallet Balance, show the exact amount using reserved funds and require confirmation.
4. User manually selects affected Goals and amount per Goal.
5. Sum of Goal impacts must equal the excess over Free Balance exactly.
6. Each impact cannot exceed the reserved contribution of that Goal from the affected Wallet.
7. Keep original Goal reservations intact; create Funding Gaps and Repayments.
8. Expense, Journal Entry, Goal impacts, Funding Gaps, and Repayments commit atomically.

No automatic proportional or oldest-first Goal selection.

---

# 8. Transfer workflow

Fields:
- Source Financial Source.
- Destination Financial Source.
- Amount.
- Date/time.
- Optional description/reference.
- Optional separate transfer fee Expense.

Rules:
- Source and destination must be different.
- Both sources must belong to the same Owner.
- Both use EGP in MVP.
- The user does not reassign the Wallet composition manually in the normal Transfer form.
- The system preserves the exact Wallet and Unallocated split from source to destination.
- Transfer does not create Income or Expense.
- A transfer fee is a separate Expense Transaction and is charged once to the selected Wallet and source.
- If the source has insufficient Book Balance or any Wallet split would become invalid, reject the operation.

Acceptance:
- Source decreases by the Transfer amount.
- Destination increases by the same amount.
- Aggregate source cash and Wallet balances remain unchanged, before any fee.
- Provenance is carried across partially transferred amounts without consuming the same lot twice.

---

# 9. Internal allocation workflow

Used when the user needs to reassign money between Wallets or identify an Unallocated amount.

Fields:
- Financial Source.
- From: active Wallet or Unallocated.
- To: active Wallet or Unallocated.
- Amount.
- Date/time and reason.

Rules:
- From and To cannot be the same bucket.
- Exactly one side may be Unallocated; never Unallocated to Unallocated.
- Available amount is validated after locking the source and affected Wallets.
- The operation is a balanced reclassification on the same source GL account.
- No Income, Expense, or cash transfer is created.
- A manual Allocation Transaction and immutable Allocation Movement explain the event.

Acceptance:
- Source Book Balance is unchanged.
- Source Wallet balance decreases and destination Wallet balance increases by the same amount, or Unallocated changes accordingly.
- Total Wallets + Unallocated still equals source Book Balance.

---

# 10. Goals and Repayments

## Goal management

Fields:
- Name and optional description.
- Target amount.
- Optional due date.
- Status.

A Goal can be funded by multiple Wallets. Each contribution shows its Wallet and amount.

## Fund / Release

- Fund from Free Balance only.
- Funding creates a Goal Movement and changes Reserved/Free Balance only.
- Release reverses part or all of the reservation and changes no cash balance.
- Neither creates Income or Expense.

## Spend

- A Goal Spend is a real Expense linked to a Goal Movement.
- Expense and Goal Movement are atomic.
- Wallet Balance decreases once; Reserved Balance decreases by the Goal spend amount.

## Funding Gap

For a non-Goal Expense that uses reserved money:
- Require confirmation.
- User chooses Goals and exact affected amounts.
- Keep original reservations.
- Create a Funding Gap and a Repayment obligation for the affected Wallet.
- Show the outstanding amount and optional due date.
- Allow partial repayment.
- Cancellation requires a reason and never deletes original financial history.

---

# 11. Receivables, Payables, and Debts

- Use one External Party identity per person/organization; it may also have an Owner role.
- Receivable: amount owed to the Workspace/Owner by an External Party.
- Payable: real amount owed by the Workspace/Owner to an External Party.
- Debt: obligation between creditor and debtor External Parties.
- Each record has principal, currency, optional due date, description, status, and linked project/Owner when applicable.
- Support partial and full settlement.
- Every settlement is a separate cash Transaction linked to the obligation.
- Collecting an already recognized Receivable must not recognize Income again.
- Paying a recognized Payable must not record the Expense twice.
- Repaying loan principal is not an operating Expense; interest is separate.
- Do not create Payables automatically for internal Owner distributions.

---

# 12. Categories management

- Income and Expense have separate category trees.
- Maximum depth is two: parent and direct child.
- Parent may be selected directly even if it has children.
- Category is required on every Income and Expense.
- Only active categories can be used for new Transactions.
- Names are unique across the entire category list for the same movement type after normalization.
- Parent/level cannot be changed after creation.
- A child cannot be moved to another parent.
- Rename is allowed after use; historical rows display the current name.
- Archive a parent and its children atomically only if none has been used.
- Restore the parent with the children archived in the same original operation.
- No merge feature.
- Copy a complete tree, active nodes only, new IDs, same movement type, no history or balance data.
- Manual drag-and-drop order is independent for Income and Expense, including archived nodes.
- Description and color are optional. Child inherits parent color by default but can override it.
- XLSX only in MVP, one workbook with Income and Expense sheets, active categories only on export.
- Each import operation processes one selected sheet/type only (Income or Expense); it does not mix both lists in one import action.
- Import preview appears before confirmation. Invalid/conflicting rows follow the detailed import policy in the Financial Accounting decision log; a parent-name conflict skips the whole tree.

---

# 13. MixCode integration workflow

- MixCode is the source of truth for Clients and Projects.
- MixWallet syncs reference data only; never invoices, payments, or financial Transactions.
- Daily automatic sync plus manual Sync Now.
- Dedicated sync page shows last successful run, next run, status, counts of created/updated records, and errors.
- Retry temporary failures a bounded number of times; exhausted failures remain visible.
- Provider + External ID is the stable match key.
- Inactive/deleted Clients and Projects are archived locally and hidden from new selections; historical links remain.
- Selecting a Project derives its Client if present.
- Project may exist without a Client; Client cannot be linked independently without Project.
- Transaction stores Project and Client name snapshots at the time of posting; current names may also be displayed.
- Income payments are separate Transactions. Advance payments with no known Project are ordinary Income with a description and no Client link.
- Refunds are separate Expense Transactions linked to the Project.
- No contract value or commercial discount tracking.

Integration failure must never block or mutate financial posting unless the user is explicitly attempting to refresh the reference selection.

---

# 14. Reconciliation workflow

1. Select a Financial Source.
2. Enter statement date and actual balance, or mark actual balance unknown/unverified.
3. Compare with Book Balance.
4. If a difference exists, create review items and add notes.
5. Do not auto-create Income, Expense, or Adjustment for an unexplained difference.
6. Once the reason is confirmed, create the correct financial Transaction and link it to the reconciliation item.
7. Mark the reconciliation matched only when no unexplained difference remains.

---

# 15. Users, permissions, and audit

- Multiple users share one Workspace.
- A user with Manage Users permission may update others' permissions and their own.
- A user with Manage Users permission may disable/re-enable other users, but cannot disable their own current account.
- Re-enabled users retain previous permissions.
- At least one active administrator must remain.
- No permanent user deletion; disable access and preserve history.
- Log administrative changes with actor, timestamp, subject, and old/new values where applicable.
- Audit events are append-only and must be written atomically with the administrative change.
- Do not log passwords, tokens, secrets, or sensitive authentication values.

---

# 16. Reports

MVP reports should answer operational questions without pretending to be statutory financial statements:

- Source Book Balance and reconciliation status.
- Wallet Balance, Reserved Balance, Free Balance, and Funding Gaps.
- Owner allocation overview.
- Unallocated amounts by source.
- Income and Expense by date, category, Owner, Wallet, and Project.
- Project actual receipts, refunds, expenses, and net receipts.
- Transfers and internal Allocations.
- Open Receivables, Payables, Debts, and Repayments.
- Goal progress and due dates.
- Transaction history with original/reversal links.
- Audit history for authorized users.

Every report must state whether it displays source cash, Wallet allocation, obligations, or reservations. Never add different views of the same cash together.

---

# 17. MVP acceptance gates

The product is ready for initial real financial use only when:

1. A user can create Owners, Wallets, and Financial Sources with correct ownership rules.
2. Income and optional manual distribution post once and produce correct Wallet/source balances.
3. Collection fees and other bank fees are separate Expenses and never deducted twice.
4. Expense supports independent Owner/Wallet and Financial Source selection.
5. Transfer preserves Wallet and Unallocated splits.
6. Manual Allocation changes Wallet attribution without changing source cash.
7. Goals and Funding Gaps preserve Wallet, Reserved, and Free Balance invariants.
8. Receivables, Payables, Debts, and partial settlements do not duplicate Income/Expense.
9. Category rules and XLSX import/export follow the approved behavior.
10. MixCode reference sync never creates financial activity.
11. Reconciliation differences remain non-financial until confirmed.
12. Reversals preserve original history and dependent events.
13. User permissions and Audit Logs satisfy the approved rules.
14. Financial concurrency, idempotency, rebuild, and backup-restore tests pass.
15. The UI keeps accounting internals out of normal daily entry flows.
