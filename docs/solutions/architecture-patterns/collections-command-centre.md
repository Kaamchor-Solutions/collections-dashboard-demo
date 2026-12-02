---
title: Leadership-first collections command centre
date: 2026-08-05
category: architecture-patterns
module: collections-command-centre
problem_type: architecture_pattern
component: payments
severity: medium
applies_when:
  - "Leadership needs one view of receivables across branches and client accounts"
  - "Collection status is fragmented across phone calls, spreadsheets, email, and chat"
  - "Users need a ranked queue and drill-down evidence before live providers are connected"
symptoms:
  - "Owners must call branch account managers to discover overdue high-value bills"
  - "Invoice follow-ups, contact attempts, ownership, and next actions are not visible in one workflow"
related_components:
  - assistant
  - development_workflow
  - documentation
tags:
  - collections-command-centre
  - accounts-receivable
  - invoice-workflow
  - client-360
  - branch-scope
  - deterministic-demo
---

# Leadership-first collections command centre

## Context

Advertising-agency receivables often arrive as disconnected phone calls, spreadsheets, email threads, and WhatsApp updates. The Ledgerline prototype turns that status chase into one leadership-facing operating picture: a ranked "What needs attention now" queue, followed by a client-office workspace with invoices, evidence, ownership, and a chronological accountability timeline. The product contract is recorded in `README.md`.

The queue unit is deliberately a collection account (one client in one office), not an individual invoice. The account owns one workflow owner, next action, due point, promise/dispute state, and escalation sponsor, while invoices retain financial truth and evidence (`src/domain/types.ts:32-70`). The seeded graph contains 14 fictional Indian offices and linked clients, invoices, and documents; the invariant is covered by `src/domain/domain.test.ts:31-37`.

This is a deterministic ideation artifact, not a production finance system. The README states that balances, clients, scans, and integrations are synthetic, that data stays in memory, and that no bank, ERP, GST, OCR, voice, messaging, or live LLM provider is called (`README.md:36-50`). The role switcher demonstrates perspective boundaries only; it is not authentication or production authorization.

## Guidance

### Make canonical state the source of truth

Represent money as integer INR paise and calculate dates against one fixed IST demo clock. `Money` is typed as INR with a paise integer (`src/domain/types.ts:8-11`), and `DEMO_NOW` fixes the scenario (`src/domain/dates.ts:5-20`). This makes ranking, aging, clock advancement, screenshots, and tests reproducible. Keep mutations in one governed reducer: accepted commands return the next state plus ordered timeline events, while rejected commands preserve the prior state (`src/state/reducer.ts:28-38`).

Build every screen from perspective-scoped selectors instead of storing totals in components. `visibleAccounts`, `queueRows`, `officeRollups`, `visibleBanks`, and `bankTotal` derive the read model and narrow branch views to the assigned office (`src/domain/selectors.ts`, lines 52-67, 70-108, and 119-138). Queue ordering is stable and explainable: exposure, overdue age, broken promises, contact coverage, disputes, client risk, and escalation each contribute named factors (`src/domain/priority.ts:13-27`). This serves the goal of fewer overdue high-value invoices better than a list sorted only by amount or age.

### Keep leadership priority and operator accountability together

Make the queue the default landing surface, with office, aging, owner, contact, workflow state, promise, and search filters. Preserve filter context in the URL so a summary or queue row opens the same account without losing operating context (`src/app/App.tsx:83-103`). On the client route, show the owner, sponsor, next action, due date, invoice ledger, document evidence, and reverse-chronological timeline. The invoice route isolates one scan and its invoice-linked events while retaining a link back to Client 360 (`src/app/App.tsx:154-165`).

Treat "who acts next" as a first-class field. Queue rows render the accountable workflow owner, escalation sponsor when present, and due action (`src/app/App.tsx:105-107`). Leadership may sponsor an escalation, but the operational owner remains visible in the account record; this is the difference between a leadership command centre and a list of balances.

### Govern intake before changing exposure

Use a local select, validate, stage, and approve flow for the prototype. CSV parsing checks required headers, references, dates, INR amounts, canonical invoice duplicates, and quoted values (`src/domain/import/csv.ts:26` and `src/domain/domain.test.ts:65-77`). The intake screen keeps rows in memory, displays held errors, and labels central approval as the point at which rows become authoritative (`src/app/App.tsx:167-200`). The reducer only approves valid staged rows, rejects replay of an already-reviewed batch, resolves each client-office account, preserves invoice metadata, and records an approval event (`src/state/reducer.ts:39-68`; `src/state/reducer.test.ts:54-67`).

The same pattern is suitable for future Excel, ERP, or email connectors: normalize external data into a validated staging record, require a maker-checker decision, then derive queue and office totals from approved canonical state. Do not let an upload shortcut the audit trail or directly mutate a component-local total.

### Make the assistant advisory and traceable

Generate the end-of-day brief and supported answers from the same selectors that power the queue. Claims include a source label and canonical source path; supported intents cover priority, exposure, promises, offices, and next actions, while unsupported mutation requests are refused (`src/domain/briefing.ts:22-55`). The UI labels the assistant deterministic, read-only, and source-linked (`src/app/App.tsx:203-218`). This makes an AI-like surface useful for leadership without allowing it to mark invoices paid, change owners, approve messages, or silently change policy.

## Why This Matters

The design converts an unstructured "call the branch and ask what is pending" routine into a repeatable control loop: rank the conversations most likely to change collections, show the reason for the rank, identify the owner and due action, then preserve every outcome in the account timeline. An account-level queue keeps outreach context together and reduces duplicate outreach risk across invoices; the invoice ledger still exposes amount, status, GST metadata, and scans for reconciliation (`src/domain/types.ts:32-49`; `src/app/App.tsx:144-151`).

Explainability is operational, not cosmetic. A score factor such as a broken promise or an open dispute tells leadership why an account outranks another and what intervention is appropriate (`src/domain/priority.ts:17-25`). Source and freshness labels prevent simulated balances or manually uploaded records from being mistaken for live integrations (`src/app/App.tsx`, lines 78 and 109-110). The fixed clock and reducer event log make the same scenario replayable in a demo, test, or design review instead of depending on whatever happened in a person's inbox that morning.

## When to Apply

Apply this pattern when an organization has multiple branches, a central accounts-receivable team, high-value overdue invoices, and weak visibility into contact attempts, promises, disputes, or ownership. It is especially useful for a prototype or staged rollout where leadership needs to validate the operating workflow before committing to live bank, GST, ERP, messaging, or voice integrations.

Do not treat the client-side perspective switcher as a production security boundary. A production implementation still needs server-side authorization, persistence, identity, audit retention, connector controls, and privacy policy. Keep deterministic fixtures and explicit "simulated/no message sent" labels until each real provider has a governed integration and reconciliation contract (`README.md`).

## Examples

- **Leadership-to-invoice journey.** Open `/`, select the attention queue, choose Zenith Consumer, inspect the owner/sponsor and accountability timeline, then open `ZNL/26-041` to view its scan and invoice-linked history. The browser proof is in `tests/e2e/collections.spec.ts:3-16`; route and evidence composition is in `src/app/App.tsx`, lines 70-80, 123-165.
- **Perspective-safe drill-down.** In the Mumbai branch perspective, queue and office selectors return only Mumbai records (`src/domain/selectors.ts`, lines 52-55 and 128-138). A foreign client, invoice, or office resolves to the same neutral not-found state rather than revealing whether the ID exists (`src/app/App.tsx`, lines 154-160 and 220-222; `tests/e2e/collections.spec.ts:18-27`).
- **Broken-promise handling.** If an active promise passes its due action, clock advancement emits one "Promise missed" event, marks the promise broken, escalates the account, and is idempotent on repeat (`src/state/reducer.ts:70-84`; `src/state/reducer.test.ts:69-79`). Priority and briefing selectors then expose the broken commitment through the same queue and source-linked assistant claim.
- **Controlled intake.** Load the demo CSV, observe one valid row and one held row, switch to Central accounts, and approve only the valid row. The reducer test demonstrates that authoritative invoices, account links, and metadata are applied, records an approval event, and rejects replay without duplicating the invoice (`src/state/reducer.test.ts:44-67`).
- **Advisory EOD question.** Ask "Which account should I call first?" or "What is overdue?" The assistant returns a deterministic answer and source ID; an unsupported request to mark an invoice paid remains a refusal without a timeline event (`src/domain/briefing.ts:37-51`; `src/state/reducer.ts:37`; `src/domain/domain.test.ts:79-89`).

## Related

- Demo route map, role boundaries, and integration boundary: `README.md`.
- Core domain contracts: `src/domain/types.ts:1-211`.
- Shared read model and priority policy: `src/domain/selectors.ts:52-142`, `src/domain/priority.ts:5-28`.
- Governed transitions and audit events: `src/state/reducer.ts:28-129`.
- Verification examples: `src/domain/domain.test.ts:12-89`, `src/state/reducer.test.ts:6-96`, `tests/e2e/collections.spec.ts:3-36`.
- Industry references: [ICAI internal-control guidance](https://www.icai.org/post/535), [Zoho receivables reporting](https://www.zoho.com/en-sg/books/help/reports/receivables.html), and [Microsoft Dynamics 365 Collections workspace](https://learn.microsoft.com/en-us/dynamics365/finance/accounts-receivable/collectionsworkspace). These support the aging, drill-down, owner/activity, and source-linked summary shape; they do not turn this fictional prototype into a live integration.
