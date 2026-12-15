# MixWallet Documentation

Start here before changing product behavior, database structure or implementation.

## Main references

- [Implementation Tracker](implementation-tracker.md) — the single source of truth for execution status, tasks, dependencies and blockers.
- [System Design](system_design/MixWallet_Documentation_Index.md) — index and precedence rules for approved product, financial and technical specifications.

## Working rules

1. Read the relevant system-design documents before implementing a feature.
2. Treat the approved workflows, ERD, Posting Matrix, migration blueprint and financial invariants as the product/financial specification.
3. Inspect actual code and tests before deciding whether a task is already implemented.
4. Follow `.ai/guidelines/database_conventions.md` and `.ai/guidelines/feature_docs.md`.
5. Keep task status only in [Implementation Tracker](implementation-tracker.md). Do not create parallel task trackers.
6. A specification marked complete does not mean its code or tests are complete.
