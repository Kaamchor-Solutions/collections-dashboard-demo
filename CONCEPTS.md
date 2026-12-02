# Project vocabulary

This glossary defines project-specific terms used by the collections command centre. Definitions describe domain meaning rather than implementation details or current fixture values.

## Collections command centre

### Collection account
A receivable work unit representing one client within one office, coordinating its active invoices under one operational owner, next action, due point, and escalation context.

A collection account keeps the client conversation together while invoice records retain amount, payment state, tax metadata, and document evidence. It can remain useful as a historical Client 360 record after all invoices are settled.

### Client 360
The drill-down workspace for one collection account, combining client and office context, invoice ledger, document evidence, accountable owner, next action, and chronological workflow events.

### Priority factors
The named, additive reasons that explain why one active collection account is ranked ahead of another, including exposure, overdue age, promises, contact coverage, disputes, client risk, and escalation.

Priority factors are evidence for an operating decision, not a prediction of payment probability. The queue must expose the factors and the resulting next action together.

### Promise-to-pay
A recorded commitment that a client will make a payment by a stated date, with an active, kept, or broken outcome tracked in the collection workflow.

A missed active promise becomes a broken commitment and is retained in the account timeline so that escalation and future priority remain explainable.

### Maker-checker intake
A controlled data-import pattern in which submitted invoice rows are parsed and staged for review before an authorized central accounts user applies valid rows to authoritative demo state.

Invalid rows remain held with row-level errors, while approval records an audit event; staging alone must not change collection totals.

### Perspective scope
The demonstrable visibility and command boundary for a selected leadership, central accounts, or branch account-manager view.

Perspective scope is a prototype behavior check, not production authorization. Real financial data requires server-enforced identity, authorization, persistence, and audit controls.

## Assistant

### Source-linked briefing
A deterministic end-of-day summary or supported answer whose claims are derived from the same visible read models as the dashboard and link back to canonical account, office, or balance paths that can drill into invoice and timeline context.

The briefing is advisory and read-only in this prototype: it cannot mark invoices paid, change owners, approve messages, or change policy.

## Flagged ambiguities

- "Account" means a client-office collection account in this product, not an individual invoice or a user login.
- "Owner" means the accountable operational workflow owner; leadership escalation sponsorship is additional context and does not replace that owner.
