import { agingBucket, daysOverdue } from './dates'
import { addMoney, money } from './money'
import type { CollectionAccount, Invoice, Money, PriorityFactor, PriorityResult } from './types'

export function accountOutstanding(account: CollectionAccount, invoiceById: Map<string, Invoice>) {
  return account.invoiceIds.reduce((total, id) => addMoney(total, invoiceById.get(id)?.outstanding ?? money(0)), money(0))
}

export function oldestOverdueDays(account: CollectionAccount, invoiceById: Map<string, Invoice>, nowIso: string): number {
  return Math.max(...account.invoiceIds.map((id) => daysOverdue(invoiceById.get(id)?.dueDate ?? nowIso.slice(0, 10), nowIso)), 0)
}

export function priorityForAccount(account: CollectionAccount, invoiceById: Map<string, Invoice>, nowIso: string, derived?: { outstanding: Money; overdue: number }): PriorityResult {
  const outstanding = derived?.outstanding ?? accountOutstanding(account, invoiceById)
  const overdue = derived?.overdue ?? oldestOverdueDays(account, invoiceById, nowIso)
  const factors: PriorityFactor[] = []
  const exposurePoints = outstanding.paise >= 150_000_000 ? 24 : outstanding.paise >= 80_000_000 ? 18 : outstanding.paise >= 30_000_000 ? 12 : outstanding.paise > 0 ? 6 : 0
  factors.push({ id: 'exposure', label: 'Exposure', points: exposurePoints, explanation: `${Math.round(outstanding.paise / 100000)}L outstanding` })
  const agePoints = overdue > 120 ? 18 : overdue > 90 ? 15 : overdue > 60 ? 12 : overdue > 30 ? 8 : overdue > 0 ? 4 : 0
  factors.push({ id: 'age', label: 'Age', points: agePoints, explanation: overdue ? `${overdue} days overdue · ${agingBucket(overdue)}` : 'No invoice overdue' })
  factors.push({ id: 'promise', label: 'Broken promise', points: account.promiseState === 'broken' ? 18 : account.promiseState === 'active' ? 4 : 0, explanation: account.promiseState === 'broken' ? 'Committed date passed without payment reference' : account.promiseState === 'active' ? 'Payment promise is active' : 'No broken commitment' })
  factors.push({ id: 'contact', label: 'Contact coverage', points: account.contactCoverage === 'none' ? 12 : account.contactCoverage === 'partial' ? 8 : 0, explanation: account.contactCoverage === 'none' ? 'No finance contact logged' : account.contactCoverage === 'partial' ? 'Follow-up history is incomplete' : 'Recent contact is covered' })
  factors.push({ id: 'dispute', label: 'Dispute risk', points: account.disputeState === 'open' ? 10 : account.disputeState === 'resolved' ? 2 : 0, explanation: account.disputeState === 'open' ? 'Open issue can delay payment' : account.disputeState === 'resolved' ? 'Dispute was resolved' : 'No active dispute' })
  factors.push({ id: 'risk', label: 'Client risk', points: account.clientRisk === 'high' ? 8 : account.clientRisk === 'medium' ? 4 : 0, explanation: `${account.clientRisk} relationship risk` })
  factors.push({ id: 'escalation', label: 'Escalation', points: account.escalationLevel === 'executive' ? 10 : account.escalationLevel === 'watch' ? 5 : 0, explanation: account.escalationLevel === 'executive' ? 'Leadership sponsor is visible' : account.escalationLevel === 'watch' ? 'Central review threshold reached' : 'Branch-managed account' })
  const score = Math.min(100, factors.reduce((sum, factor) => sum + factor.points, 0))
  return { score, band: score >= 70 ? 'critical' : score >= 45 ? 'high' : 'standard', factors }
}
