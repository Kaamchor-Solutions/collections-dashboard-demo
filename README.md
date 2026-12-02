# Collections dashboard demo (Ledgerline)

A receivables collections dashboard for a multi-office business: one ranked "what needs
attention now" queue, with every client account, invoice, owner, and timeline one click away.
All data is invented.

**Live demo:** https://kaamchor-solutions.github.io/collections-dashboard-demo/

![Leadership overview with totals, top attention items, and the end-of-day briefing](docs/media/overview.png)

![Attention queue ranked by blended risk, with filters for office, aging, owner, and state](docs/media/attention-queue.png)

## What it shows

Ledgerline is a static prototype of a collections command centre for an advertising agency
with 14 offices. It replaces the phone, Excel, email, and WhatsApp status chase with:

- **Command centre** - totals, the top five accounts to move today, cash context, and office cards.
- **Attention queue** - accounts ranked by exposure, age, broken promises, contact coverage,
  disputes, and escalation. Each row says why it is ranked and who owns the next step.
  Filters live in the URL.
- **Client and invoice pages** - invoices, a watermarked fictional scan, the accountable owner,
  and a timeline of every action.
- **Office billing** - billing, exposure, aging, and contact coverage across the 14 offices.
- **Upload and review** - load a CSV, see row-level validation, and approve or reject the batch
  as central accounts (maker-checker). Invalid rows stay visible and never change totals.
- **End-of-day briefing** - a fixed, rule-based summary and a bounded question box. Every answer
  links to its source. It explains the queue; it cannot change it.

A "Preview as" switcher shows the leadership, central accounts, and single-branch views. A
branch user sees only its own accounts and gets a neutral "not available" for anything else.
"Advance demo day" moves the clock so missed actions surface; "Reset" restores the start state.

## Run it

Requirements: Node 24 or newer, and npm.

```bash
npm ci
npm run dev
```

Checks:

```bash
npm run typecheck
npm run lint
npm test -- --run
npm run build
npx playwright install chromium   # once
npm run test:e2e
```

The build in `dist/` uses relative asset paths and hash routing (`#/queue`), so it works from
any sub-path, including GitHub Pages.

## What is synthetic

Everything. All offices, clients, balances, invoices, GST fields, contacts, timelines, and
documents are invented. Seeded scans carry a `FICTIONAL DEMO` watermark. Bank balances and
outreach outcomes are labelled simulated. Uploaded CSVs stay in memory; nothing is written to
browser storage, and a refresh resets the demo.

## What it does not do

- No email, phone, WhatsApp, bank, ERP, GST, e-invoice, OCR, or AI provider is called.
- No sign-in. The "Preview as" switcher demonstrates view boundaries; it is not access control.
- No persistence, no server, no reminders actually sent.

## What a real engagement adds

- **Real data connections** - receivables from your accounting system or ERP, bank balances,
  and invoice scans pulled in on a schedule, with reconciliation when sources disagree.
- **Permissions** - sign-in and server-side rules so each branch, desk, and leader sees only
  what they should.
- **Audit trail** - a stored, tamper-evident record of who approved, changed, or escalated
  what, and when.
- **Your workflow** - your own ranking rules, escalation steps, reminder wording, and approval
  chain, with a person approving anything that goes out to a client.

## Project layout

- `src/app/App.tsx` - screens and routing
- `src/domain/` - ranking, selectors, permissions, CSV parsing, briefing
- `src/state/` - reducer and demo store
- `src/data/demo/fixtures.ts` - the invented data
- `tests/e2e/` - Playwright journeys
- `docs/solutions/` - design notes

## License

MIT. See [LICENSE](LICENSE).

## Who builds this

Built by [Kaamchor](https://bekaamchor.com/?utm_source=github&utm_medium=readme&utm_campaign=collections-dashboard-demo),
a small team that connects the tools a business already uses to AI, with a person keeping the
final say. If this looks like a problem you have,
[book a free 30-minute call](https://bekaamchor.com/contact?utm_source=github&utm_medium=readme&utm_campaign=collections-dashboard-demo)
or write to [hello@bekaamchor.com](mailto:hello@bekaamchor.com).
More: [demos](https://github.com/Kaamchor-Solutions/demos) ·
[all Kaamchor repos](https://github.com/Kaamchor-Solutions).
