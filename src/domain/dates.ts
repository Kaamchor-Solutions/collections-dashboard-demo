const IST_OFFSET = '+05:30'
const dateFormatter = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })

export const DEMO_NOW = '2026-08-05T18:30:00+05:30'

export function isoDate(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Date must be ISO YYYY-MM-DD')
  const parsed = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) throw new Error('Invalid calendar date')
  return value
}

export function addDays(date: string, days: number): string {
  const parsed = new Date(`${isoDate(date)}T00:00:00Z`)
  parsed.setUTCDate(parsed.getUTCDate() + days)
  return parsed.toISOString().slice(0, 10)
}

export function daysOverdue(dueDate: string, nowIso = DEMO_NOW): number {
  const due = Date.parse(`${isoDate(dueDate)}T00:00:00Z`)
  const today = Date.parse(`${isoDate(nowIso.slice(0, 10))}T00:00:00Z`)
  return Math.max(0, Math.floor((today - due) / 86_400_000))
}

export function agingBucket(days: number): 'current' | '1-30' | '31-60' | '61-90' | '91-120' | '120+' {
  if (days <= 0) return 'current'
  if (days <= 30) return '1-30'
  if (days <= 60) return '31-60'
  if (days <= 90) return '61-90'
  if (days <= 120) return '91-120'
  return '120+'
}

export function formatDate(date: string): string {
  return dateFormatter.format(new Date(`${date}T12:00:00${IST_OFFSET}`))
}

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso))
}
