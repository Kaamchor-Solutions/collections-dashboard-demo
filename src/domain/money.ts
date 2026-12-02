import type { Money } from './types'

const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

export function money(paise: number): Money {
  if (!Number.isSafeInteger(paise) || paise < 0) throw new Error('Money must be a safe, non-negative integer in paise')
  return { currency: 'INR', paise }
}

export function parseInr(value: string): Money {
  const normalized = value.trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) throw new Error('Enter an INR amount with up to two decimal places')
  const [whole, fraction = ''] = normalized.split('.')
  const paise = Number(whole) * 100 + Number((fraction + '00').slice(0, 2))
  return money(paise)
}

export function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) throw new Error('Currency mismatch')
  return money(a.paise + b.paise)
}

export function subtractMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) throw new Error('Currency mismatch')
  if (b.paise > a.paise) throw new Error('Cannot subtract more than the outstanding balance')
  return money(a.paise - b.paise)
}

export function formatInr(value: Money): string {
  return INR.format(value.paise / 100)
}
