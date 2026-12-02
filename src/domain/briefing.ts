import { formatDateTime, formatDate } from './dates'
import { formatInr, money } from './money'
import { allQueueRows, totalOutstanding, totalOverdue, officeRollups, bankTotal, type OfficeRollup } from './selectors'
import type { AssistantMessage, DemoState } from './types'
import { paths } from '../navigation/routes'

export interface BriefingClaim {
  id: string
  title: string
  text: string
  sourceLabel: string
  sourcePath: string
  sourceType: 'account' | 'office' | 'balance'
}

export interface Briefing {
  asOf: string
  headline: string
  claims: BriefingClaim[]
}

export function buildBriefing(state: DemoState, rows = allQueueRows(state), rollups: OfficeRollup[] = officeRollups(state, rows)): Briefing {
  const top = rows[0]
  const brokenPromises = rows.filter((row) => row.account.promiseState === 'broken')
  const noContact = rows.filter((row) => row.account.contactCoverage === 'none')
  const exceptionalOffice = [...rollups].sort((a, b) => b.outstanding - a.outstanding)[0]
  const claims: BriefingClaim[] = []
  if (top) claims.push({ id: `claim-${top.account.id}`, title: 'Priority action', text: `${top.client.name} in ${top.office.city} is priority ${top.priority.score}/100 with ${formatInr(top.outstandingMoney)} outstanding and ${top.oldestOverdue} days overdue.`, sourceLabel: top.client.name, sourcePath: paths.client(top.account.id), sourceType: 'account' })
  claims.push({ id: 'claim-exposure', title: 'Exposure at a glance', text: `${formatInr(money(totalOutstanding(state, rows)))} remains across ${rows.length} active client-office accounts; ${formatInr(money(totalOverdue(state, rows)))} is overdue.`, sourceLabel: 'Attention queue', sourcePath: paths.queue(), sourceType: 'account' })
  if (brokenPromises.length) claims.push({ id: 'claim-promises', title: 'Broken commitments', text: `${brokenPromises.length} account${brokenPromises.length === 1 ? '' : 's'} have a missed promise. The next review is owned by ${brokenPromises[0]?.account.workflowOwnerName ?? 'the workflow owner'}.`, sourceLabel: 'Broken promises', sourcePath: paths.queue(new URLSearchParams({ promise: 'broken' }).toString()), sourceType: 'account' })
  if (noContact.length) claims.push({ id: 'claim-contact', title: 'Coverage gap', text: `${noContact.length} account${noContact.length === 1 ? '' : 's'} have no recorded finance contact. Start with the oldest due action.`, sourceLabel: 'No contact', sourcePath: paths.queue(new URLSearchParams({ contact: 'none' }).toString()), sourceType: 'account' })
  if (exceptionalOffice) claims.push({ id: 'claim-office', title: 'Office exception', text: `${exceptionalOffice.office.city} carries the largest visible exposure at ${formatInr(money(exceptionalOffice.outstanding))}.`, sourceLabel: exceptionalOffice.office.city, sourcePath: paths.office(exceptionalOffice.office.id), sourceType: 'office' })
  claims.push({ id: 'claim-cash', title: 'Cash context', text: `${formatInr(money(bankTotal(state)))} is represented across the simulated bank snapshots. The oldest balance is marked stale for review.`, sourceLabel: 'Bank balances', sourcePath: `${paths.overview()}?focus=cash`, sourceType: 'balance' })
  return { asOf: formatDateTime(state.clockIso), headline: top ? `${top.client.name} is the first conversation to move today.` : 'No active collection work matches the current perspective.', claims }
}

export function answerQuestion(state: DemoState, prompt: string): { text: string; sourceIds: string[] } {
  const normalized = prompt.trim().toLowerCase()
  if (!normalized) return { text: 'Ask about priority accounts, overdue exposure, office exceptions, contact coverage, or next actions.', sourceIds: [] }
  if ((normalized.includes('who') || normalized.includes('which')) && (normalized.includes('call') || normalized.includes('follow') || normalized.includes('first'))) {
    const row = allQueueRows(state)[0]
    return row ? { text: `${row.account.workflowOwnerName} owns the next action for ${row.client.name}: ${row.account.nextAction} due ${formatDate(row.account.nextActionDue ?? state.clockIso.slice(0, 10))}.`, sourceIds: [row.account.id] } : { text: 'No visible active account has a scheduled next action.', sourceIds: [] }
  }
  const briefing = buildBriefing(state)
  if (normalized.includes('office')) {
    const officeClaim = briefing.claims.find((claim) => claim.sourceType === 'office')
    return officeClaim ? { text: officeClaim.text, sourceIds: [officeClaim.id] } : { text: 'No office exception is present in this perspective.', sourceIds: [] }
  }
  if (normalized.includes('overdue') || normalized.includes('receivable') || normalized.includes('outstanding')) return { text: briefing.claims.find((claim) => claim.id === 'claim-exposure')?.text ?? 'No exposure is visible.', sourceIds: ['claim-exposure'] }
  if (normalized.includes('promise')) return { text: briefing.claims.find((claim) => claim.id === 'claim-promises')?.text ?? 'No broken promises are visible.', sourceIds: ['claim-promises'] }
  return { text: 'I can answer questions about priority accounts, overdue exposure, office exceptions, contact coverage, and next actions. I cannot mark invoices paid, change owners, approve messages, or change policy.', sourceIds: [] }
}

export function assistantMessage(id: string, role: AssistantMessage['role'], text: string, state: DemoState, sourceIds?: string[]): AssistantMessage {
  return { id, role, text, sourceIds, asOf: formatDateTime(state.clockIso) }
}
