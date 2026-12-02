import { addDays, DEMO_NOW } from '../domain/dates'
import { isTerminalInvoice } from '../domain/lifecycle'
import { subtractMoney, money } from '../domain/money'
import { canApplyBatch, canMutateAccount } from '../domain/permissions'
import { cloneDemoEntities } from '../data/demo/fixtures'
import { emptyQueueFilters } from '../domain/filters'
import type { CollectionAccount, CommandResult, DemoCommand, DemoState, Invoice, TimelineEvent } from '../domain/types'

export function initialDemoState(): DemoState {
  return { entities: cloneDemoEntities(), perspective: 'leadership', branchOfficeId: 'mumbai', clockIso: DEMO_NOW, filters: emptyQueueFilters(), assistantHistory: [] }
}

function newEvent(state: DemoState, input: Omit<TimelineEvent, 'id' | 'at'>): TimelineEvent {
  const base = `${input.accountId}-${input.type}-${state.entities.events.length + 1}`
  return { ...input, id: `evt-${base}`, at: state.clockIso }
}

function withEvents(state: DemoState, events: TimelineEvent[]): DemoState {
  return { ...state, entities: { ...state.entities, events: [...state.entities.events, ...events] } }
}

function accountOrError(state: DemoState, accountId: string): CollectionAccount {
  const account = state.entities.accounts.find((item) => item.id === accountId)
  if (!account) throw new Error('Collection account not found')
  return account
}

export function applyCommand(state: DemoState, command: DemoCommand): CommandResult {
  try {
    if (command.type === 'reset') return { state: initialDemoState(), events: [] }
    if (command.type === 'set-perspective') return { state: { ...state, perspective: command.perspective, branchOfficeId: command.branchOfficeId ?? state.branchOfficeId, filters: emptyQueueFilters(), assistantHistory: [] }, events: [] }
    if (command.type === 'set-filters') {
      const nextFilters = { ...state.filters, ...command.filters }
      const unchanged = Object.keys(nextFilters).every((key) => nextFilters[key as keyof typeof nextFilters] === state.filters[key as keyof typeof state.filters])
      return unchanged ? { state, events: [] } : { state: { ...state, filters: nextFilters }, events: [] }
    }
    if (command.type === 'add-assistant-message') return { state: { ...state, assistantHistory: [...state.assistantHistory, command.message] }, events: [] }
    if (command.type === 'stage-batch') return { state: { ...state, stagedBatch: command.batch }, events: [] }
    if (command.type === 'reject-batch') {
      if (!canApplyBatch(state.perspective) || !state.stagedBatch) throw new Error('Central accounts approval is required')
      const batch = state.stagedBatch
      if (batch.status !== 'staged') throw new Error('Batch is no longer awaiting review')
      const rejectedAccount = batch.rows.map((row) => state.entities.accounts.find((account) => account.clientId === row.clientId && account.officeId === row.officeId)).find(Boolean)
      const event = newEvent(state, { accountId: rejectedAccount?.id ?? 'system', actor: 'Central AR desk', actorRole: 'central', type: 'approval', title: 'Import batch rejected', detail: `${batch.fileName} remains staged as rejected. No totals changed.`, source: 'manual' })
      return { state: withEvents({ ...state, stagedBatch: { ...batch, status: 'rejected' } }, [event]), events: [event] }
    }
    if (command.type === 'approve-batch') {
      if (!canApplyBatch(state.perspective) || !state.stagedBatch) throw new Error('Central accounts approval is required')
      const batch = state.stagedBatch
      if (batch.status !== 'staged') throw new Error('Batch is no longer awaiting review')
      const validRows = batch.rows.filter((row) => row.valid)
      if (!validRows.length) throw new Error('No valid rows are available for approval')
      const resolvedRows = validRows.map((row) => ({ row, account: state.entities.accounts.find((account) => account.clientId === row.clientId && account.officeId === row.officeId) }))
      if (resolvedRows.some(({ account }) => !account)) throw new Error('Every valid row must resolve to an existing collection account')
      const existingNumbers = new Set(state.entities.invoices.map((invoice) => invoice.number))
      if (validRows.some((row) => existingNumbers.has(row.invoiceNumber))) throw new Error('A staged invoice number already exists in authoritative records')
      const generatedIds = validRows.map((_row, index) => `import-${batch.id}-${index + 1}`)
      if (state.entities.invoices.some((invoice) => generatedIds.includes(invoice.id))) throw new Error('A staged batch identifier already exists in authoritative records')
      const invoices = resolvedRows.map(({ row, account }, index): Invoice => ({ id: `import-${batch.id}-${index + 1}`, accountId: account!.id, officeId: row.officeId, clientId: row.clientId, number: row.invoiceNumber, invoiceDate: row.invoiceDate || addDays(row.dueDate, -30), dueDate: row.dueDate, amount: row.amount, outstanding: row.amount, tax: money(Math.round(row.amount.paise * 0.18)), gstin: row.gstin || 'DEMO-PENDING', placeOfSupply: row.placeOfSupply || 'Demo', status: 'open', source: 'uploaded', documentIds: [] }))
      const importedByAccount = new Map<string, string[]>()
      for (const invoice of invoices) importedByAccount.set(invoice.accountId, [...(importedByAccount.get(invoice.accountId) ?? []), invoice.id])
      const nextAccounts = state.entities.accounts.map((account) => {
        const importedIds = importedByAccount.get(account.id)
        return importedIds?.length ? { ...account, invoiceIds: [...account.invoiceIds, ...importedIds] } : account
      })
      const nextEntities = { ...state.entities, invoices: [...state.entities.invoices, ...invoices], accounts: nextAccounts }
      const event = newEvent(state, { accountId: resolvedRows[0]?.account?.id ?? 'system', actor: 'Central AR desk', actorRole: 'central', type: 'approval', title: 'Import batch approved', detail: `${validRows.length} row(s) became authoritative. Source file retained in the audit trail.`, source: 'manual' })
      return { state: { ...state, entities: { ...nextEntities, events: [...nextEntities.events, event] }, stagedBatch: { ...batch, status: 'approved' } }, events: [event] }
    }
    if (command.type === 'advance-clock') {
      if (state.perspective === 'branch') throw new Error('Only leadership or central accounts can advance demo time')
      const nextClock = `${addDays(state.clockIso.slice(0, 10), command.days)}T18:30:00+05:30`
      if (nextClock === state.clockIso) return { state, events: [] }
      const events: TimelineEvent[] = []
      const accounts: CollectionAccount[] = state.entities.accounts.map((account): CollectionAccount => {
        if (!account.nextActionDue || account.nextActionDue >= nextClock.slice(0, 10) || account.state === 'paid' || account.state === 'closed') return account
        const duplicate = state.entities.events.some((event) => event.accountId === account.id && (event.title === 'Action missed' || event.title === 'Promise missed') && event.detail.includes(account.nextActionDue!))
        if (duplicate) return account
        const missedPromise = account.promiseState === 'active'
        events.push(newEvent({ ...state, clockIso: nextClock }, { accountId: account.id, actor: 'System', actorRole: 'system', type: 'system', title: missedPromise ? 'Promise missed' : 'Action missed', detail: `${account.nextActionDue} due action passed without a recorded outcome.`, outcome: missedPromise ? 'Promise marked broken · escalation review suggested' : 'Escalation review suggested', nextOwner: account.workflowOwnerName, source: 'simulated' }))
        return account.state === 'ready' || account.state === 'contact-in-progress' || missedPromise ? { ...account, state: 'escalated', promiseState: missedPromise ? 'broken' : account.promiseState, escalationLevel: account.escalationLevel === 'none' ? 'watch' : account.escalationLevel, tags: [...new Set([...account.tags, 'missed action'])] } : account
      })
      const next = { ...state, clockIso: nextClock, entities: { ...state.entities, accounts, events: [...state.entities.events, ...events] } }
      return { state: next, events }
    }
    const account = 'accountId' in command ? accountOrError(state, command.accountId) : undefined
    if (account && !canMutateAccount(state.perspective, state.branchOfficeId, account)) throw new Error('This perspective cannot change the selected account')
    if (command.type === 'record-contact' && account) {
      const updated = { ...account, contactCoverage: 'covered' as const, lastContactAt: state.clockIso, nextAction: command.nextAction, nextActionDue: command.dueAt, state: 'contact-in-progress' as const }
      const event = newEvent(state, { accountId: account.id, actor: account.workflowOwnerName, actorRole: account.workflowOwnerRole, type: 'contact', title: 'Follow-up outcome recorded', detail: command.outcome, channel: command.channel, outcome: command.outcome, nextAction: command.nextAction, dueAt: command.dueAt, source: 'manual' })
      return { state: withEvents({ ...state, entities: { ...state.entities, accounts: state.entities.accounts.map((item) => item.id === account.id ? updated : item) } }, [event]), events: [event] }
    }
    if (command.type === 'record-promise' && account) {
      const updated = { ...account, state: 'promise-to-pay' as const, promiseState: 'active' as const, nextAction: 'Confirm payment reference', nextActionDue: command.dueAt }
      const event = newEvent(state, { accountId: account.id, actor: account.workflowOwnerName, actorRole: account.workflowOwnerRole, type: 'promise', title: 'Promise to pay recorded', detail: command.note, channel: 'phone', outcome: `Promise due ${command.dueAt}`, nextAction: updated.nextAction, dueAt: command.dueAt, source: 'manual' })
      return { state: withEvents({ ...state, entities: { ...state.entities, accounts: state.entities.accounts.map((item) => item.id === account.id ? updated : item) } }, [event]), events: [event] }
    }
    if (command.type === 'record-dispute' && account) {
      const updated = { ...account, state: 'disputed' as const, disputeState: 'open' as const, nextAction: 'Resolve dispute with client finance', nextActionDue: addDays(state.clockIso.slice(0, 10), 2) }
      const event = newEvent(state, { accountId: account.id, actor: account.workflowOwnerName, actorRole: account.workflowOwnerRole, type: 'dispute', title: 'Dispute recorded', detail: command.reason, channel: 'email', outcome: 'Open · central review required', nextAction: updated.nextAction, dueAt: updated.nextActionDue, source: 'manual' })
      return { state: withEvents({ ...state, entities: { ...state.entities, accounts: state.entities.accounts.map((item) => item.id === account.id ? updated : item) } }, [event]), events: [event] }
    }
    if (command.type === 'transfer-owner' && account) {
      if (state.perspective !== 'central' && state.perspective !== 'leadership') throw new Error('Central accounts must approve ownership transfers')
      const updated = { ...account, workflowOwnerId: command.ownerId, workflowOwnerName: command.ownerName, workflowOwnerRole: command.ownerRole, state: command.ownerRole === 'central' ? 'escalated' as const : account.state, escalationLevel: command.ownerRole === 'central' ? 'watch' as const : account.escalationLevel }
      const event = newEvent(state, { accountId: account.id, actor: 'Central AR desk', actorRole: 'central', type: 'handoff', title: 'Workflow owner transferred', detail: command.reason, priorOwner: account.workflowOwnerName, nextOwner: command.ownerName, nextAction: account.nextAction, dueAt: account.nextActionDue, source: 'manual' })
      return { state: withEvents({ ...state, entities: { ...state.entities, accounts: state.entities.accounts.map((item) => item.id === account.id ? updated : item) } }, [event]), events: [event] }
    }
    if (command.type === 'record-payment') {
      const invoice = state.entities.invoices.find((item) => item.id === command.invoiceId)
      if (!invoice) throw new Error('Invoice not found')
      if (isTerminalInvoice(invoice.status) || invoice.outstanding.paise <= 0) throw new Error('This invoice has no payable balance')
      if (command.amount.currency !== invoice.outstanding.currency) throw new Error('Currency mismatch')
      if (command.amount.paise <= 0 || command.amount.paise > invoice.outstanding.paise) throw new Error('Payment must be greater than zero and no more than the outstanding balance')
      const targetAccount = accountOrError(state, invoice.accountId)
      if (!canMutateAccount(state.perspective, state.branchOfficeId, targetAccount)) throw new Error('This perspective cannot reconcile payment')
      const nextOutstanding = subtractMoney(invoice.outstanding, command.amount)
      const nextInvoice = { ...invoice, outstanding: nextOutstanding, status: nextOutstanding.paise === 0 ? 'paid' as const : 'partially-paid' as const }
      const nextInvoices = state.entities.invoices.map((item) => item.id === invoice.id ? nextInvoice : item)
      const remaining = nextInvoices.filter((item) => targetAccount.invoiceIds.includes(item.id) && item.outstanding.paise > 0 && !isTerminalInvoice(item.status))
      const nextAccount = remaining.length ? targetAccount : { ...targetAccount, state: 'paid' as const, nextAction: 'No further action · all invoices reconciled', nextActionDue: undefined, noActionReason: 'All relevant invoices are terminal' }
      const event = newEvent(state, { accountId: targetAccount.id, invoiceId: invoice.id, actor: state.perspective === 'central' ? 'Central AR desk' : targetAccount.workflowOwnerName, actorRole: state.perspective === 'central' ? 'central' : targetAccount.workflowOwnerRole, type: 'payment', title: nextOutstanding.paise === 0 ? 'Invoice fully paid' : 'Partial payment reconciled', detail: `${command.note} Outstanding is now ${nextOutstanding.paise / 100} INR.`, outcome: nextOutstanding.paise === 0 ? 'Invoice closed' : 'Account remains active', source: 'manual' })
      return { state: withEvents({ ...state, entities: { ...state.entities, invoices: nextInvoices, accounts: state.entities.accounts.map((item) => item.id === nextAccount.id ? nextAccount : item) } }, [event]), events: [event] }
    }
    throw new Error('Command is not available in this demo')
  } catch (error) {
    return { state, events: [], error: error instanceof Error ? error.message : 'Command rejected' }
  }
}
