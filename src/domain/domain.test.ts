import { describe, expect, it } from 'vitest'
import { agingBucket, daysOverdue, isoDate } from './dates'
import { formatInr, parseInr } from './money'
import { priorityForAccount } from './priority'
import { cloneDemoEntities } from '../data/demo/fixtures'
import { parseCsvText } from './import/csv'
import { accountRow, allQueueRows, bankTotal, officeRollups, queueRows, visibleBanks, visibleOffices } from './selectors'
import { buildBriefing, answerQuestion } from './briefing'
import { emptyQueueFilters } from './filters'
import { initialDemoState } from '../state/reducer'

describe('domain primitives and fictional graph', () => {
  it('preserves INR paise and Indian grouping', () => {
    expect(() => parseInr('18,50,000')).toThrow()
    expect(parseInr('1850000.50').paise).toBe(185000050)
    expect(formatInr(parseInr('1850000'))).toContain('18,50,000')
    expect(() => parseInr('12.345')).toThrow()
  })

  it('calculates deterministic aging at boundaries', () => {
    expect(daysOverdue('2026-08-05')).toBe(0)
    expect(daysOverdue('2026-08-04')).toBe(1)
    expect(daysOverdue('2026-05-07')).toBe(90)
    expect(agingBucket(0)).toBe('current')
    expect(agingBucket(91)).toBe('91-120')
    expect(agingBucket(121)).toBe('120+')
    expect(isoDate('2024-02-29')).toBe('2024-02-29')
    expect(() => isoDate('2025-02-29')).toThrow()
  })

  it('builds a linked, non-empty 14-office fictional graph', () => {
    const entities = cloneDemoEntities()
    expect(entities.offices).toHaveLength(14)
    expect(entities.offices.every((office) => entities.clients.some((client) => client.officeId === office.id))).toBe(true)
    expect(entities.invoices.every((invoice) => entities.accounts.some((account) => account.id === invoice.accountId))).toBe(true)
    expect(entities.documents.every((document) => entities.invoices.some((invoice) => invoice.id === document.invoiceId))).toBe(true)
  })

  it('returns explainable priority factors for Zenith', () => {
    const entities = cloneDemoEntities()
    const account = entities.accounts.find((item) => item.id === 'acct-zenith')!
    const result = priorityForAccount(account, new Map(entities.invoices.map((invoice) => [invoice.id, invoice])), '2026-08-05T18:30:00+05:30')
    expect(result.score).toBeGreaterThanOrEqual(70)
    expect(result.band).toBe('critical')
    expect(result.factors.map((factor) => factor.id)).toEqual(['exposure', 'age', 'promise', 'contact', 'dispute', 'risk', 'escalation'])
    expect(result.factors.find((factor) => factor.id === 'promise')?.points).toBe(18)
  })

  it('scopes queue, office, bank, and closed-account selectors to the active perspective', () => {
    const leadership = initialDemoState()
    const allRows = allQueueRows(leadership)
    expect(allRows.length).toBeGreaterThan(1)
    expect(queueRows({ ...leadership, filters: { ...emptyQueueFilters(), officeId: 'mumbai' } }).every((row) => row.office.id === 'mumbai')).toBe(true)
    const branch = { ...leadership, perspective: 'branch' as const, branchOfficeId: 'mumbai', filters: emptyQueueFilters() }
    expect(queueRows(branch).every((row) => row.office.id === 'mumbai')).toBe(true)
    expect(visibleOffices(branch).map((office) => office.id)).toEqual(['mumbai'])
    expect(visibleBanks(branch).every((bank) => bank.officeId === 'mumbai')).toBe(true)
    expect(bankTotal(branch)).toBeLessThan(bankTotal(leadership))
    const closedAccount = leadership.entities.accounts.find((account) => account.id === 'acct-zenith')!
    const closedState = { ...leadership, entities: { ...leadership.entities, accounts: leadership.entities.accounts.map((account) => account.id === closedAccount.id ? { ...account, state: 'closed' as const } : account), invoices: leadership.entities.invoices.map((invoice) => closedAccount.invoiceIds.includes(invoice.id) ? { ...invoice, status: 'paid' as const, outstanding: { currency: 'INR' as const, paise: 0 } } : invoice) } }
    expect(accountRow(closedState, closedAccount.id)?.client.name).toBe('Zenith Consumer Ltd.')
    expect(officeRollups(branch)).toHaveLength(1)
  })

  it('validates CSV headers, canonical duplicates, INR/date fields, and quoted values', () => {
    const entities = cloneDemoEntities()
    const missing = parseCsvText('officeId,clientId\nmumbai,zenith-consumer', entities.offices, entities.clients)
    expect(missing.errors[0]).toContain('Missing required columns')
    const duplicate = parseCsvText('officeId,clientId,invoiceNumber,dueDate,outstandingInr\nmumbai,zenith-consumer,ZNL/26-041,2026-08-15,10', entities.offices, entities.clients, new Set(['ZNL/26-041']))
    expect(duplicate.rows[0]?.errors.join(' ')).toContain('duplicate')
    const invalid = parseCsvText('officeId,clientId,invoiceNumber,dueDate,outstandingInr\nmumbai,zenith-consumer,NEW/1,2026-02-30,nope', entities.offices, entities.clients)
    expect(invalid.rows[0]?.valid).toBe(false)
    expect(invalid.rows[0]?.errors.join(' ')).toContain('outstandingInr')
    const quoted = parseCsvText('officeId,clientId,invoiceNumber,invoiceDate,dueDate,outstandingInr,currency,gstin,placeOfSupply\nmumbai,zenith-consumer,"NEW,1",2026-07-01,2026-08-15,10,INR,00AAAAA0000A0Z0,"Maharashtra, India"', entities.offices, entities.clients)
    expect(quoted.rows[0]?.valid).toBe(true)
    expect(quoted.rows[0]?.placeOfSupply).toBe('Maharashtra, India')
  })

  it('keeps briefing source links aligned with the visible selectors', () => {
    const state = initialDemoState()
    const broken = { ...state, entities: { ...state.entities, accounts: state.entities.accounts.map((account) => account.id === 'acct-zenith' ? { ...account, promiseState: 'broken' as const } : account) } }
    const briefing = buildBriefing(broken)
    expect(briefing.claims.some((claim) => claim.id === 'claim-cash')).toBe(true)
    expect(briefing.claims.find((claim) => claim.id === 'claim-promises')?.sourcePath).toContain('promise=broken')
    const response = answerQuestion(state, 'Which account should I call first?')
    expect(response.sourceIds).toHaveLength(1)
    expect(response.text).toContain('owns the next action')
    expect(answerQuestion(state, 'What is overdue?').sourceIds).toEqual(['claim-exposure'])
  })
})
