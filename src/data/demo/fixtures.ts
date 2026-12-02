import { money } from '../../domain/money'
import type { BankBalance, Client, CollectionAccount, DemoEntities, DocumentRecord, Invoice, Office, TimelineEvent } from '../../domain/types'

export const offices: Office[] = [
  { id: 'mumbai', city: 'Mumbai', name: 'Mumbai HQ', region: 'West', focus: 'National consumer-brand leadership, media buying, and the deepest collection journey.', accent: '#f0a04b' },
  { id: 'delhi-ncr', city: 'Delhi NCR', name: 'Delhi NCR', region: 'North', focus: 'Automotive campaigns, government relations, and large retainers.', accent: '#e78282' },
  { id: 'bengaluru', city: 'Bengaluru', name: 'Bengaluru Studio', region: 'South', focus: 'Digital performance, product launches, and fast-changing scopes.', accent: '#9b8afb' },
  { id: 'chennai', city: 'Chennai', name: 'Chennai Office', region: 'South', focus: 'Southern automotive marketing and dealer activation.', accent: '#4cb3a3' },
  { id: 'kolkata', city: 'Kolkata', name: 'Kolkata Office', region: 'East', focus: 'Eastern retail expansion and seasonal brand campaigns.', accent: '#f0c65e' },
  { id: 'hyderabad', city: 'Hyderabad', name: 'Hyderabad Studio', region: 'South', focus: 'Healthcare communications and regulated-content workflows.', accent: '#71a8e8' },
  { id: 'pune', city: 'Pune', name: 'Pune Office', region: 'West', focus: 'FMCG launches, regional activation, and distributor-facing work.', accent: '#e794c8' },
  { id: 'ahmedabad', city: 'Ahmedabad', name: 'Ahmedabad Office', region: 'West', focus: 'B2B, infrastructure, and real-estate communications.', accent: '#c68b62' },
  { id: 'kochi', city: 'Kochi', name: 'Kochi Office', region: 'South', focus: 'Tourism, hospitality, and seasonal demand campaigns.', accent: '#62c6dd' },
  { id: 'jaipur', city: 'Jaipur', name: 'Jaipur Office', region: 'North', focus: 'Luxury retail, festive campaigns, and multi-location promotions.', accent: '#e58b54' },
  { id: 'lucknow', city: 'Lucknow', name: 'Lucknow Office', region: 'North', focus: 'Hindi-heartland consumer campaigns and regional media.', accent: '#a8bd64' },
  { id: 'chandigarh', city: 'Chandigarh', name: 'Chandigarh Office', region: 'North', focus: 'Agriculture, rural outreach, and dealer-network communications.', accent: '#7db6a9' },
  { id: 'bhubaneswar', city: 'Bhubaneswar', name: 'Bhubaneswar Office', region: 'East', focus: 'Energy, corporate communications, and CSR programmes.', accent: '#8d9de3' },
  { id: 'guwahati', city: 'Guwahati', name: 'Guwahati Office', region: 'East', focus: 'Northeast market entry, distribution support, and local-language campaigns.', accent: '#e7a56f' },
]

const clientSeed: Array<[string, string, string, string, string, number]> = [
  ['mumbai', 'zenith-consumer', 'Zenith Consumer Ltd.', 'Consumer goods', 'Rhea Menon', 185000000],
  ['delhi-ncr', 'bharat-mobility', 'Bharat Mobility Group', 'Automotive', 'Arjun Khanna', 132000000],
  ['bengaluru', 'bluepeak-fintech', 'BluePeak Fintech', 'Fintech', 'Nikhil Rao', 98000000],
  ['chennai', 'coromandel-motors', 'Coromandel Motors', 'Automotive', 'Vani Raman', 74500000],
  ['kolkata', 'eastern-loom', 'Eastern Loom & Retail', 'Retail', 'Soham Das', 52000000],
  ['hyderabad', 'deccan-life', 'Deccan Life Sciences', 'Healthcare', 'Maya Reddy', 88000000],
  ['pune', 'saffron-foods', 'Saffron Foods', 'FMCG', 'Ishita Kulkarni', 64000000],
  ['ahmedabad', 'aarna-cements', 'Aarna Cements & Infra', 'Infrastructure', 'Kunal Shah', 71000000],
  ['kochi', 'harbor-hotels', 'Harbor Hotels & Resorts', 'Hospitality', 'Anjali Kurian', 43000000],
  ['jaipur', 'rajputana-jewels', 'Rajputana Jewels', 'Luxury retail', 'Devika Rathore', 57000000],
  ['lucknow', 'ganga-products', 'Ganga Consumer Products', 'Consumer goods', 'Sameer Khan', 48000000],
  ['chandigarh', 'northfield-agri', 'Northfield AgriTech', 'Agritech', 'Manpreet Gill', 39000000],
  ['bhubaneswar', 'kalinga-energy', 'Kalinga Energy Systems', 'Energy', 'Sambit Mohanty', 61000000],
  ['guwahati', 'brahmaputra-bev', 'Brahmaputra Beverages', 'Beverages', 'Jonali Bora', 35000000],
]

export const clients: Client[] = clientSeed.map(([officeId, id, name, industry, contactName, annualPaise]) => ({
  id, officeId, name, industry, contactName, contactRole: 'Finance Director', annualValue: money(annualPaise),
}))

function invoice(input: Omit<Invoice, 'amount' | 'outstanding' | 'tax' | 'status' | 'source' | 'documentIds'> & { amount: number; outstanding: number; tax?: number; status?: Invoice['status']; source?: Invoice['source']; documentIds?: string[] }): Invoice {
  return {
    ...input,
    amount: money(input.amount),
    outstanding: money(input.outstanding),
    tax: money(input.tax ?? Math.round(input.amount * 0.18)),
    status: input.status ?? 'open',
    source: input.source ?? 'uploaded',
    documentIds: input.documentIds ?? [`doc-${input.id}`],
  }
}

export const invoices: Invoice[] = [
  invoice({ id: 'inv-zenith-041', accountId: 'acct-zenith', officeId: 'mumbai', clientId: 'zenith-consumer', number: 'ZNL/26-041', invoiceDate: '2026-05-03', dueDate: '2026-06-02', amount: 285000000, outstanding: 185000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Maharashtra', irn: 'IRN-DEMO-ZNL-041', documentIds: ['doc-zenith-041'] }),
  invoice({ id: 'inv-zenith-039', accountId: 'acct-zenith', officeId: 'mumbai', clientId: 'zenith-consumer', number: 'ZNL/26-039', invoiceDate: '2026-04-08', dueDate: '2026-05-08', amount: 165000000, outstanding: 55000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Maharashtra', status: 'partially-paid', documentIds: ['doc-zenith-039'] }),
  invoice({ id: 'inv-zenith-036', accountId: 'acct-zenith', officeId: 'mumbai', clientId: 'zenith-consumer', number: 'ZNL/26-036', invoiceDate: '2026-03-12', dueDate: '2026-04-11', amount: 92000000, outstanding: 0, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Maharashtra', status: 'paid', documentIds: ['doc-zenith-036'] }),
  invoice({ id: 'inv-zenith-034', accountId: 'acct-zenith', officeId: 'mumbai', clientId: 'zenith-consumer', number: 'ZNL/26-034', invoiceDate: '2026-02-04', dueDate: '2026-03-06', amount: 112000000, outstanding: 112000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Maharashtra', documentIds: ['doc-zenith-034'] }),
  invoice({ id: 'inv-bharat-021', accountId: 'acct-bharat', officeId: 'delhi-ncr', clientId: 'bharat-mobility', number: 'BMG/26-021', invoiceDate: '2026-05-20', dueDate: '2026-06-19', amount: 196000000, outstanding: 196000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Delhi' }),
  invoice({ id: 'inv-bluepeak-018', accountId: 'acct-bluepeak', officeId: 'bengaluru', clientId: 'bluepeak-fintech', number: 'BPF/26-018', invoiceDate: '2026-06-01', dueDate: '2026-07-01', amount: 128000000, outstanding: 88000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Karnataka' }),
  invoice({ id: 'inv-coromandel-014', accountId: 'acct-coromandel', officeId: 'chennai', clientId: 'coromandel-motors', number: 'CRM/26-014', invoiceDate: '2026-05-17', dueDate: '2026-06-16', amount: 96000000, outstanding: 41000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Tamil Nadu', status: 'partially-paid' }),
  invoice({ id: 'inv-loom-009', accountId: 'acct-loom', officeId: 'kolkata', clientId: 'eastern-loom', number: 'ELR/26-009', invoiceDate: '2026-06-14', dueDate: '2026-07-14', amount: 62000000, outstanding: 62000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'West Bengal' }),
  invoice({ id: 'inv-deccan-012', accountId: 'acct-deccan', officeId: 'hyderabad', clientId: 'deccan-life', number: 'DLS/26-012', invoiceDate: '2026-04-26', dueDate: '2026-05-26', amount: 111000000, outstanding: 111000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Telangana' }),
  invoice({ id: 'inv-saffron-007', accountId: 'acct-saffron', officeId: 'pune', clientId: 'saffron-foods', number: 'SFD/26-007', invoiceDate: '2026-06-22', dueDate: '2026-07-22', amount: 57000000, outstanding: 29000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Maharashtra', status: 'partially-paid' }),
  invoice({ id: 'inv-aarna-011', accountId: 'acct-aarna', officeId: 'ahmedabad', clientId: 'aarna-cements', number: 'ACI/26-011', invoiceDate: '2026-05-11', dueDate: '2026-06-10', amount: 88000000, outstanding: 88000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Gujarat' }),
  invoice({ id: 'inv-harbor-005', accountId: 'acct-harbor', officeId: 'kochi', clientId: 'harbor-hotels', number: 'HHR/26-005', invoiceDate: '2026-06-24', dueDate: '2026-07-24', amount: 49000000, outstanding: 12000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Kerala', status: 'partially-paid' }),
  invoice({ id: 'inv-rajputana-008', accountId: 'acct-rajputana', officeId: 'jaipur', clientId: 'rajputana-jewels', number: 'RJP/26-008', invoiceDate: '2026-05-30', dueDate: '2026-06-29', amount: 74000000, outstanding: 74000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Rajasthan' }),
  invoice({ id: 'inv-ganga-003', accountId: 'acct-ganga', officeId: 'lucknow', clientId: 'ganga-products', number: 'GCP/26-003', invoiceDate: '2026-06-28', dueDate: '2026-07-28', amount: 39000000, outstanding: 39000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Uttar Pradesh' }),
  invoice({ id: 'inv-northfield-004', accountId: 'acct-northfield', officeId: 'chandigarh', clientId: 'northfield-agri', number: 'NFA/26-004', invoiceDate: '2026-07-01', dueDate: '2026-07-31', amount: 33000000, outstanding: 33000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Chandigarh' }),
  invoice({ id: 'inv-kalinga-006', accountId: 'acct-kalinga', officeId: 'bhubaneswar', clientId: 'kalinga-energy', number: 'KES/26-006', invoiceDate: '2026-04-19', dueDate: '2026-05-19', amount: 79000000, outstanding: 79000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Odisha' }),
  invoice({ id: 'inv-brahmaputra-002', accountId: 'acct-brahmaputra', officeId: 'guwahati', clientId: 'brahmaputra-bev', number: 'BBV/26-002', invoiceDate: '2026-07-02', dueDate: '2026-08-01', amount: 28000000, outstanding: 28000000, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Assam' }),
]

const documentRecords: DocumentRecord[] = invoices.flatMap((item) => item.documentIds.map((documentId) => ({
  id: documentId,
  invoiceId: item.id,
  accountId: item.accountId,
  label: `Original invoice scan · ${item.number}`,
  kind: 'invoice-scan' as const,
  fileName: `${item.number.replaceAll('/', '-')}-FICTIONAL-DEMO.pdf`,
  mimeType: 'application/pdf' as const,
  assetPath: 'documents/fictional-invoice-scan.svg',
  source: item.source,
  status: 'available' as const,
  uploadedAt: '2026-06-04T11:20:00+05:30',
  sizeLabel: '182 KB',
})))

export const accounts: CollectionAccount[] = [
  { id: 'acct-zenith', clientId: 'zenith-consumer', officeId: 'mumbai', workflowOwnerId: 'owner-aarav', workflowOwnerName: 'Aarav Joshi', workflowOwnerRole: 'branch', escalationSponsor: 'Shekhar Mehta · Leadership', state: 'escalated', nextAction: 'Leadership-approved escalation call with finance director', nextActionDue: '2026-08-06', contactCoverage: 'partial', lastContactAt: '2026-07-30T15:10:00+05:30', clientRisk: 'high', promiseState: 'broken', disputeState: 'open', escalationLevel: 'executive', invoiceIds: ['inv-zenith-041', 'inv-zenith-039', 'inv-zenith-036', 'inv-zenith-034'], tags: ['broken promise', 'large exposure', 'dispute'] },
  { id: 'acct-bharat', clientId: 'bharat-mobility', officeId: 'delhi-ncr', workflowOwnerId: 'owner-meera', workflowOwnerName: 'Meera Sethi', workflowOwnerRole: 'branch', state: 'promise-to-pay', nextAction: 'Confirm NEFT reference after promised payment date', nextActionDue: '2026-08-07', contactCoverage: 'covered', lastContactAt: '2026-08-01T12:10:00+05:30', clientRisk: 'high', promiseState: 'active', disputeState: 'none', escalationLevel: 'watch', invoiceIds: ['inv-bharat-021'], tags: ['large exposure'] },
  { id: 'acct-bluepeak', clientId: 'bluepeak-fintech', officeId: 'bengaluru', workflowOwnerId: 'owner-kabir', workflowOwnerName: 'Kabir Nair', workflowOwnerRole: 'branch', state: 'contact-in-progress', nextAction: 'Send statement with campaign reconciliation', nextActionDue: '2026-08-08', contactCoverage: 'partial', lastContactAt: '2026-08-02T10:45:00+05:30', clientRisk: 'medium', promiseState: 'none', disputeState: 'none', escalationLevel: 'none', invoiceIds: ['inv-bluepeak-018'], tags: ['reconciliation'] },
  { id: 'acct-coromandel', clientId: 'coromandel-motors', officeId: 'chennai', workflowOwnerId: 'owner-sahana', workflowOwnerName: 'Sahana Iyer', workflowOwnerRole: 'branch', state: 'disputed', nextAction: 'Resolve media placement credit note', nextActionDue: '2026-08-06', contactCoverage: 'covered', lastContactAt: '2026-08-03T16:00:00+05:30', clientRisk: 'medium', promiseState: 'none', disputeState: 'open', escalationLevel: 'watch', invoiceIds: ['inv-coromandel-014'], tags: ['dispute'] },
  { id: 'acct-loom', clientId: 'eastern-loom', officeId: 'kolkata', workflowOwnerId: 'owner-ritwik', workflowOwnerName: 'Ritwik Sen', workflowOwnerRole: 'branch', state: 'ready', nextAction: 'First finance follow-up', nextActionDue: '2026-08-05', contactCoverage: 'none', clientRisk: 'medium', promiseState: 'none', disputeState: 'none', escalationLevel: 'none', invoiceIds: ['inv-loom-009'], tags: ['no contact'] },
  { id: 'acct-deccan', clientId: 'deccan-life', officeId: 'hyderabad', workflowOwnerId: 'central-ar-team', workflowOwnerName: 'Central AR desk', workflowOwnerRole: 'central', state: 'escalated', nextAction: 'Validate regulatory campaign acceptance proof', nextActionDue: '2026-08-05', contactCoverage: 'covered', lastContactAt: '2026-07-25T11:00:00+05:30', clientRisk: 'high', promiseState: 'broken', disputeState: 'none', escalationLevel: 'watch', invoiceIds: ['inv-deccan-012'], tags: ['broken promise'] },
  { id: 'acct-saffron', clientId: 'saffron-foods', officeId: 'pune', workflowOwnerId: 'owner-aditi', workflowOwnerName: 'Aditi Patil', workflowOwnerRole: 'branch', state: 'promise-to-pay', nextAction: 'Reconfirm distributor credit note', nextActionDue: '2026-08-10', contactCoverage: 'covered', lastContactAt: '2026-08-02T14:10:00+05:30', clientRisk: 'low', promiseState: 'active', disputeState: 'none', escalationLevel: 'none', invoiceIds: ['inv-saffron-007'], tags: [] },
  { id: 'acct-aarna', clientId: 'aarna-cements', officeId: 'ahmedabad', workflowOwnerId: 'owner-yash', workflowOwnerName: 'Yash Desai', workflowOwnerRole: 'branch', state: 'contact-in-progress', nextAction: 'Call procurement lead', nextActionDue: '2026-08-06', contactCoverage: 'partial', lastContactAt: '2026-07-29T09:40:00+05:30', clientRisk: 'medium', promiseState: 'none', disputeState: 'none', escalationLevel: 'none', invoiceIds: ['inv-aarna-011'], tags: [] },
  { id: 'acct-harbor', clientId: 'harbor-hotels', officeId: 'kochi', workflowOwnerId: 'owner-joel', workflowOwnerName: 'Joel Mathew', workflowOwnerRole: 'branch', state: 'contact-in-progress', nextAction: 'Share occupancy-linked billing note', nextActionDue: '2026-08-09', contactCoverage: 'covered', lastContactAt: '2026-08-01T09:15:00+05:30', clientRisk: 'low', promiseState: 'none', disputeState: 'none', escalationLevel: 'none', invoiceIds: ['inv-harbor-005'], tags: [] },
  { id: 'acct-rajputana', clientId: 'rajputana-jewels', officeId: 'jaipur', workflowOwnerId: 'owner-kavya', workflowOwnerName: 'Kavya Singh', workflowOwnerRole: 'branch', state: 'ready', nextAction: 'First finance follow-up', nextActionDue: '2026-08-05', contactCoverage: 'none', clientRisk: 'medium', promiseState: 'none', disputeState: 'none', escalationLevel: 'none', invoiceIds: ['inv-rajputana-008'], tags: ['no contact'] },
  { id: 'acct-ganga', clientId: 'ganga-products', officeId: 'lucknow', workflowOwnerId: 'owner-faizan', workflowOwnerName: 'Faizan Ali', workflowOwnerRole: 'branch', state: 'ready', nextAction: 'Send statement of account', nextActionDue: '2026-08-08', contactCoverage: 'partial', lastContactAt: '2026-07-31T13:05:00+05:30', clientRisk: 'low', promiseState: 'none', disputeState: 'none', escalationLevel: 'none', invoiceIds: ['inv-ganga-003'], tags: [] },
  { id: 'acct-northfield', clientId: 'northfield-agri', officeId: 'chandigarh', workflowOwnerId: 'owner-gurpreet', workflowOwnerName: 'Gurpreet Kaur', workflowOwnerRole: 'branch', state: 'contact-in-progress', nextAction: 'Follow up on dealer ledger', nextActionDue: '2026-08-11', contactCoverage: 'partial', lastContactAt: '2026-08-02T11:05:00+05:30', clientRisk: 'low', promiseState: 'none', disputeState: 'none', escalationLevel: 'none', invoiceIds: ['inv-northfield-004'], tags: [] },
  { id: 'acct-kalinga', clientId: 'kalinga-energy', officeId: 'bhubaneswar', workflowOwnerId: 'central-ar-team', workflowOwnerName: 'Central AR desk', workflowOwnerRole: 'central', state: 'escalated', nextAction: 'Central review of milestone certificate', nextActionDue: '2026-08-06', contactCoverage: 'covered', lastContactAt: '2026-07-24T10:20:00+05:30', clientRisk: 'high', promiseState: 'broken', disputeState: 'none', escalationLevel: 'watch', invoiceIds: ['inv-kalinga-006'], tags: ['broken promise', 'central review'] },
  { id: 'acct-brahmaputra', clientId: 'brahmaputra-bev', officeId: 'guwahati', workflowOwnerId: 'owner-rohan', workflowOwnerName: 'Rohan Bora', workflowOwnerRole: 'branch', state: 'ready', nextAction: 'First finance follow-up', nextActionDue: '2026-08-08', contactCoverage: 'none', clientRisk: 'low', promiseState: 'none', disputeState: 'none', escalationLevel: 'none', invoiceIds: ['inv-brahmaputra-002'], tags: ['no contact'] },
]

const deepEvents: TimelineEvent[] = [
  { id: 'evt-zenith-upload', accountId: 'acct-zenith', invoiceId: 'inv-zenith-041', at: '2026-06-04T11:20:00+05:30', actor: 'Aarav Joshi', actorRole: 'branch', type: 'approval', title: 'Invoice scan uploaded', detail: 'Original scan attached to the June media retainer. Awaited central validation.', source: 'uploaded' },
  { id: 'evt-zenith-contact-1', accountId: 'acct-zenith', at: '2026-06-18T15:30:00+05:30', actor: 'Aarav Joshi', actorRole: 'branch', type: 'contact', title: 'Finance follow-up completed', detail: 'Client asked for campaign reconciliation before releasing the balance.', channel: 'phone', outcome: 'Reconciliation requested', nextAction: 'Send campaign reconciliation', dueAt: '2026-06-20', source: 'manual' },
  { id: 'evt-zenith-promise', accountId: 'acct-zenith', invoiceId: 'inv-zenith-039', at: '2026-06-26T12:00:00+05:30', actor: 'Aarav Joshi', actorRole: 'branch', type: 'promise', title: 'Promise to pay recorded', detail: 'Client finance director committed to clear ₹55L by 10 July.', channel: 'phone', outcome: 'Promise: 10 Jul 2026', nextAction: 'Confirm payment reference', dueAt: '2026-07-10', source: 'manual' },
  { id: 'evt-zenith-missed', accountId: 'acct-zenith', at: '2026-07-11T09:00:00+05:30', actor: 'System', actorRole: 'system', type: 'system', title: 'Promise missed', detail: 'The 10 July commitment passed without a payment reference. Account moved to escalation watch.', outcome: 'Escalation trigger fired', nextOwner: 'Aarav Joshi', source: 'simulated' },
  { id: 'evt-zenith-dispute', accountId: 'acct-zenith', invoiceId: 'inv-zenith-041', at: '2026-07-16T14:45:00+05:30', actor: 'Rhea Menon', actorRole: 'branch', type: 'dispute', title: 'Dispute raised on media placements', detail: 'Client requested credit for three under-delivered regional placements. Evidence attached for review.', channel: 'email', outcome: 'Open · ₹18.5L under review', source: 'uploaded' },
  { id: 'evt-zenith-handoff', accountId: 'acct-zenith', at: '2026-07-25T10:00:00+05:30', actor: 'Central AR desk', actorRole: 'central', type: 'handoff', title: 'Central AR handoff requested', detail: 'Two broken commitments and unresolved dispute crossed the central review threshold.', priorOwner: 'Aarav Joshi', nextOwner: 'Aarav Joshi', nextAction: 'Leadership-approved escalation call', dueAt: '2026-08-06', source: 'simulated' },
  { id: 'evt-zenith-message', accountId: 'acct-zenith', at: '2026-07-29T11:10:00+05:30', actor: 'Central AR desk', actorRole: 'central', type: 'message', title: 'Sensitive WhatsApp reminder held', detail: 'High-value disputed account requires human approval. No message was sent.', channel: 'whatsapp', outcome: 'Awaiting approval · simulated', source: 'simulated' },
  { id: 'evt-zenith-contact-2', accountId: 'acct-zenith', at: '2026-07-30T15:10:00+05:30', actor: 'Aarav Joshi', actorRole: 'branch', type: 'contact', title: 'Escalation context updated', detail: 'Client asked for leadership call after final reconciliation pack is shared.', channel: 'phone', outcome: 'Leadership sponsor requested', nextAction: 'Leadership-approved escalation call', dueAt: '2026-08-06', source: 'manual' },
  { id: 'evt-zenith-payment', accountId: 'acct-zenith', invoiceId: 'inv-zenith-039', at: '2026-08-01T16:25:00+05:30', actor: 'Central AR desk', actorRole: 'central', type: 'payment', title: 'Partial payment reconciled', detail: '₹10L received against ZNL/26-039. Outstanding exposure re-ranked without closing the account.', outcome: '₹10L applied', source: 'manual' },
]

const genericEvents: TimelineEvent[] = accounts.filter((a) => a.id !== 'acct-zenith').flatMap((account) => [
  { id: `evt-${account.id}-seed`, accountId: account.id, at: '2026-07-30T10:00:00+05:30', actor: account.workflowOwnerName, actorRole: account.workflowOwnerRole, type: 'system' as const, title: account.contactCoverage === 'none' ? 'Follow-up due' : 'Account reviewed', detail: account.contactCoverage === 'none' ? 'No finance contact has been logged yet for this account.' : 'Latest owner review is reflected in the active queue.', nextAction: account.nextAction, dueAt: account.nextActionDue, source: 'simulated' as const },
])

export const events: TimelineEvent[] = [...deepEvents, ...genericEvents]

export const banks: BankBalance[] = [
  { id: 'bank-hdfc-main', bankName: 'HDFC Bank', accountLabel: 'Operating account · Mumbai', balance: money(385400000), asOf: '2026-08-05T17:45:00+05:30', source: 'simulated', freshness: 'fresh', officeId: 'mumbai' },
  { id: 'bank-icici-central', bankName: 'ICICI Bank', accountLabel: 'Collections account · Central', balance: money(218700000), asOf: '2026-08-04T18:10:00+05:30', source: 'simulated', freshness: 'stale' },
  { id: 'bank-axis-delhi', bankName: 'Axis Bank', accountLabel: 'Delhi NCR operating', balance: money(126300000), asOf: '2026-08-05T16:55:00+05:30', source: 'uploaded', freshness: 'fresh', officeId: 'delhi-ncr' },
  { id: 'bank-kotak-south', bankName: 'Kotak Mahindra Bank', accountLabel: 'South offices sweep', balance: money(174900000), asOf: '2026-08-01T17:30:00+05:30', source: 'simulated', freshness: 'stale' },
]

export const demoEntities: DemoEntities = { offices, clients, invoices, accounts, events, documents: documentRecords, banks }

export function cloneDemoEntities(): DemoEntities {
  return structuredClone(demoEntities)
}
