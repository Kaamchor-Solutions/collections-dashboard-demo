import { agingBucket } from './dates'
import { isTerminalInvoice } from './lifecycle'
import { accountOutstanding, oldestOverdueDays, priorityForAccount } from './priority'
import { canViewAccount } from './permissions'
import { EMPTY_QUEUE_FILTERS } from './filters'
import type { BankBalance, CollectionAccount, DemoEntities, DemoState, Invoice, Money, Office, Role } from './types'

export interface QueueRow {
  account: CollectionAccount
  client: NonNullable<ReturnType<typeof clientById>>
  office: NonNullable<ReturnType<typeof officeById>>
  invoices: Invoice[]
  outstanding: number
  outstandingMoney: Money
  oldestOverdue: number
  aging: string
  priority: ReturnType<typeof priorityForAccount>
}

export interface OfficeRollup {
  office: Office
  accounts: number
  outstanding: number
  overdue: number
  highRisk: number
  coverage: number
}

export function clientById(entities: DemoEntities, id: string) {
  return entities.clients.find((item) => item.id === id)
}

export function officeById(entities: DemoEntities, id: string) {
  return entities.offices.find((item) => item.id === id)
}

function invoiceMap(entities: DemoEntities): Map<string, Invoice> {
  return new Map(entities.invoices.map((item) => [item.id, item]))
}

function invoicesFromMap(account: CollectionAccount, map: Map<string, Invoice>): Invoice[] {
  return account.invoiceIds.map((id) => map.get(id)).filter((item): item is Invoice => Boolean(item))
}

function hasActiveInvoice(account: CollectionAccount, map: Map<string, Invoice>): boolean {
  return account.invoiceIds.some((id) => {
    const invoice = map.get(id)
    return Boolean(invoice && !isTerminalInvoice(invoice.status) && invoice.outstanding.paise > 0)
  })
}

export function visibleAccounts(state: DemoState): CollectionAccount[] {
  return state.entities.accounts.filter((account) => canViewAccount(state.perspective, state.branchOfficeId, account))
}

export function invoicesForAccount(entities: DemoEntities, account: CollectionAccount): Invoice[] {
  return invoicesFromMap(account, invoiceMap(entities))
}

function buildRow(state: DemoState, account: CollectionAccount, map: Map<string, Invoice>, requireActive: boolean): QueueRow | undefined {
  const client = clientById(state.entities, account.clientId)
  const office = officeById(state.entities, account.officeId)
  if (!client || !office || (requireActive && !hasActiveInvoice(account, map))) return undefined
  const invoices = invoicesFromMap(account, map)
  const outstandingMoney = accountOutstanding(account, map)
  const oldest = oldestOverdueDays(account, map, state.clockIso)
  return { account, client, office, invoices, outstanding: outstandingMoney.paise, outstandingMoney, oldestOverdue: oldest, aging: agingBucket(oldest), priority: priorityForAccount(account, map, state.clockIso, { outstanding: outstandingMoney, overdue: oldest }) }
}

function deriveQueueRows(state: DemoState, filters: typeof EMPTY_QUEUE_FILTERS): QueueRow[] {
  const map = invoiceMap(state.entities)
  const normalizedSearch = filters.search.toLowerCase()
  return visibleAccounts(state)
    .filter((account) => !filters.officeId || account.officeId === filters.officeId)
    .filter((account) => !filters.owner || account.workflowOwnerName === filters.owner)
    .filter((account) => !filters.contact || account.contactCoverage === filters.contact)
    .filter((account) => !filters.state || account.state === filters.state)
    .filter((account) => !filters.promise || account.promiseState === filters.promise)
    .map((account) => buildRow(state, account, map, true))
    .filter((row): row is QueueRow => Boolean(row))
    .filter((row) => !filters.aging || row.aging === filters.aging)
    .filter((row) => !normalizedSearch || `${row.client.name} ${row.office.city} ${row.account.workflowOwnerName}`.toLowerCase().includes(normalizedSearch))
    .sort((a, b) => b.priority.score - a.priority.score || b.oldestOverdue - a.oldestOverdue || b.outstanding - a.outstanding || a.account.id.localeCompare(b.account.id))
}

export function allQueueRows(state: DemoState): QueueRow[] {
  return deriveQueueRows(state, EMPTY_QUEUE_FILTERS)
}

export function queueRows(state: DemoState): QueueRow[] {
  return deriveQueueRows(state, state.filters)
}

export function officeRollups(state: DemoState, rows = allQueueRows(state)): OfficeRollup[] {
  const byOffice = new Map<string, { accounts: number; outstanding: number; overdue: number; highRisk: number; covered: number }>()
  for (const row of rows) {
    const current = byOffice.get(row.office.id) ?? { accounts: 0, outstanding: 0, overdue: 0, highRisk: 0, covered: 0 }
    current.accounts += 1
    current.outstanding += row.outstanding
    current.overdue += row.oldestOverdue > 0 ? 1 : 0
    current.highRisk += row.priority.band !== 'standard' ? 1 : 0
    current.covered += row.account.contactCoverage === 'covered' ? 1 : 0
    byOffice.set(row.office.id, current)
  }
  return visibleOffices(state).map((office) => {
    const current = byOffice.get(office.id) ?? { accounts: 0, outstanding: 0, overdue: 0, highRisk: 0, covered: 0 }
    return { office, accounts: current.accounts, outstanding: current.outstanding, overdue: current.overdue, highRisk: current.highRisk, coverage: current.accounts ? Math.round((current.covered / current.accounts) * 100) : 0 }
  })
}

export function totalOutstanding(state: DemoState, rows = allQueueRows(state)): number {
  return rows.reduce((sum, row) => sum + row.outstanding, 0)
}

export function totalOverdue(state: DemoState, rows = allQueueRows(state)): number {
  return rows.filter((row) => row.oldestOverdue > 0).reduce((sum, row) => sum + row.outstanding, 0)
}

export function accountRow(state: DemoState, accountId: string): QueueRow | undefined {
  const account = visibleAccounts(state).find((item) => item.id === accountId)
  return account ? buildRow(state, account, invoiceMap(state.entities), false) : undefined
}

export function eventTimeline(state: DemoState, accountId: string, invoiceId?: string) {
  return state.entities.events.filter((event) => event.accountId === accountId && (!invoiceId || event.invoiceId === invoiceId)).sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id))
}

export function visibleOffices(state: DemoState): Office[] {
  return state.perspective === 'branch' ? state.entities.offices.filter((office) => office.id === state.branchOfficeId) : state.entities.offices
}

export function visibleBanks(state: DemoState): BankBalance[] {
  return state.perspective === 'branch' ? state.entities.banks.filter((bank) => bank.officeId === state.branchOfficeId) : state.entities.banks
}

export function bankTotal(state: DemoState): number {
  return visibleBanks(state).reduce((sum, bank) => sum + bank.balance.paise, 0)
}

export function roleLabel(role: Role): string {
  return role === 'leadership' ? 'Leadership' : role === 'central' ? 'Central accounts' : 'Branch account manager'
}
