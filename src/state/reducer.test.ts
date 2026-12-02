import { describe, expect, it } from 'vitest'
import { parseCsvText } from '../domain/import/csv'
import { cloneDemoEntities } from '../data/demo/fixtures'
import { initialDemoState, applyCommand } from './reducer'

describe('governed demo reducer', () => {
  it('rejects branch access to a foreign office without state or event changes', () => {
    const state = { ...initialDemoState(), perspective: 'branch' as const, branchOfficeId: 'pune' }
    const result = applyCommand(state, { type: 'record-dispute', accountId: 'acct-zenith', reason: 'Should not be visible' })
    expect(result.error).toContain('cannot change')
    expect(result.state.entities.events).toHaveLength(state.entities.events.length)
    expect(result.state.entities.accounts).toEqual(state.entities.accounts)
  })

  it('records a contact as one ordered event and updates the owner work', () => {
    const state = { ...initialDemoState(), perspective: 'branch' as const, branchOfficeId: 'mumbai' }
    const result = applyCommand(state, { type: 'record-contact', accountId: 'acct-zenith', channel: 'phone', outcome: 'Finance director confirmed reconciliation', nextAction: 'Send reconciliation pack', dueAt: '2026-08-08' })
    expect(result.error).toBeUndefined()
    expect(result.events).toHaveLength(1)
    expect(result.events[0]?.type).toBe('contact')
    expect(result.state.entities.accounts.find((account) => account.id === 'acct-zenith')?.nextAction).toBe('Send reconciliation pack')
  })

  it('advances the fixed clock idempotently and marks missed work once', () => {
    const state = { ...initialDemoState(), perspective: 'central' as const }
    const first = applyCommand(state, { type: 'advance-clock', days: 2 })
    const second = applyCommand(first.state, { type: 'advance-clock', days: 0 })
    expect(first.state.clockIso.slice(0, 10)).toBe('2026-08-07')
    expect(first.events.some((event) => event.title === 'Action missed')).toBe(true)
    expect(second.events).toHaveLength(0)
  })

  it('applies partial then full payment while retaining timeline history', () => {
    const state = { ...initialDemoState(), perspective: 'central' as const }
    const partial = applyCommand(state, { type: 'record-payment', invoiceId: 'inv-zenith-041', amount: { currency: 'INR', paise: 1000000 }, note: 'Partial receipt' })
    const invoice = partial.state.entities.invoices.find((item) => item.id === 'inv-zenith-041')!
    expect(invoice.outstanding.paise).toBe(184000000)
    expect(invoice.status).toBe('partially-paid')
    const full = applyCommand(partial.state, { type: 'record-payment', invoiceId: 'inv-zenith-041', amount: invoice.outstanding, note: 'Final receipt' })
    expect(full.state.entities.invoices.find((item) => item.id === invoice.id)?.status).toBe('paid')
    expect(full.state.entities.events.filter((event) => event.invoiceId === invoice.id).length).toBeGreaterThan(1)
  })

  it('keeps invalid imports staged without changing authoritative entities', () => {
    const entities = cloneDemoEntities()
    const text = 'officeId,clientId,invoiceNumber,invoiceDate,dueDate,outstandingInr\n' + 'mumbai,zenith-consumer,DEMO/1,2026-07-01,2026-08-15,4500000\n' + 'pune,zenith-consumer,DEMO/2,2026-07-01,2026-08-15,nope'
    const parsed = parseCsvText(text, entities.offices, entities.clients)
    expect(parsed.rows).toHaveLength(2)
    expect(parsed.rows[0]?.valid).toBe(true)
    expect(parsed.rows[1]?.valid).toBe(false)
    expect(parsed.rows[1]?.errors.join(' ')).toContain('clientId')
  })

  it('only makes valid staged rows authoritative after central approval', () => {
    const state = { ...initialDemoState(), perspective: 'central' as const }
    const batch = { id: 'batch-test', fileName: 'demo.csv', createdAt: state.clockIso, status: 'staged' as const, rows: [{ rowId: 'row-1', invoiceNumber: 'DEMO/APPROVED', officeId: 'mumbai', clientId: 'zenith-consumer', amount: { currency: 'INR' as const, paise: 4500000 }, invoiceDate: '2026-07-16', dueDate: '2026-08-15', currency: 'INR' as const, gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Maharashtra', valid: true, errors: [] }, { rowId: 'row-2', invoiceNumber: 'DEMO/HELD', officeId: 'pune', clientId: 'zenith-consumer', amount: { currency: 'INR' as const, paise: 1000 }, invoiceDate: '2026-07-16', dueDate: '2026-08-15', currency: 'INR' as const, gstin: 'DEMO-PENDING', placeOfSupply: 'Pune', valid: false, errors: ['clientId'] }] }
    const staged = applyCommand(state, { type: 'stage-batch', batch }).state
    const approved = applyCommand(staged, { type: 'approve-batch' })
    expect(approved.state.entities.invoices.some((invoice) => invoice.number === 'DEMO/APPROVED')).toBe(true)
    expect(approved.state.entities.invoices.some((invoice) => invoice.number === 'DEMO/HELD')).toBe(false)
    expect(approved.state.entities.accounts.find((account) => account.id === 'acct-zenith')?.invoiceIds.some((id) => id.includes('batch-test'))).toBe(true)
    expect(approved.state.entities.invoices.find((invoice) => invoice.number === 'DEMO/APPROVED')).toMatchObject({ invoiceDate: '2026-07-16', gstin: '00AAAAA0000A0Z0', placeOfSupply: 'Maharashtra' })
    expect(approved.state.entities.events.at(-1)?.accountId).toBe('acct-zenith')
    const replay = applyCommand(approved.state, { type: 'approve-batch' })
    expect(replay.error).toContain('no longer awaiting review')
    expect(replay.state.entities.invoices.filter((invoice) => invoice.number === 'DEMO/APPROVED')).toHaveLength(1)
  })

  it('breaks and escalates an overdue active promise exactly once', () => {
    const base = initialDemoState()
    const state = { ...base, perspective: 'central' as const, entities: { ...base.entities, accounts: base.entities.accounts.map((account) => account.id === 'acct-zenith' ? { ...account, state: 'promise-to-pay' as const, promiseState: 'active' as const, nextActionDue: '2026-08-05' } : account) } }
    const result = applyCommand(state, { type: 'advance-clock', days: 1 })
    const account = result.state.entities.accounts.find((item) => item.id === 'acct-zenith')!
    expect(account.promiseState).toBe('broken')
    expect(account.state).toBe('escalated')
    expect(result.events.some((event) => event.title === 'Promise missed')).toBe(true)
    const again = applyCommand(result.state, { type: 'advance-clock', days: 0 })
    expect(again.events).toHaveLength(0)
  })

  it('rejects overpayments and zero payments without changing the invoice', () => {
    const state = { ...initialDemoState(), perspective: 'central' as const }
    const invoice = state.entities.invoices.find((item) => item.id === 'inv-zenith-041')!
    const over = applyCommand(state, { type: 'record-payment', invoiceId: invoice.id, amount: { currency: 'INR', paise: invoice.outstanding.paise + 1 }, note: 'Too much' })
    expect(over.error).toContain('no more than the outstanding balance')
    expect(over.state.entities.invoices.find((item) => item.id === invoice.id)?.outstanding).toEqual(invoice.outstanding)
    const zero = applyCommand(state, { type: 'record-payment', invoiceId: invoice.id, amount: { currency: 'INR', paise: 0 }, note: 'No-op' })
    expect(zero.error).toContain('greater than zero')
  })

  it('reset returns the deterministic seed', () => {
    const changed = applyCommand(initialDemoState(), { type: 'record-dispute', accountId: 'acct-zenith', reason: 'temporary' }).state
    const reset = applyCommand(changed, { type: 'reset' }).state
    expect(reset).toEqual(initialDemoState())
  })
})
