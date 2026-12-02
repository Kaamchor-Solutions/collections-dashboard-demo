import { addDays, isoDate } from '../dates'
import { parseInr } from '../money'
import type { Client, Office, StagedRow } from '../types'

export interface CsvParseResult {
  rows: StagedRow[]
  errors: string[]
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = []
  let cell = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    const next = line[index + 1]
    if (char === '"' && quoted && next === '"') { cell += '"'; index += 1; continue }
    if (char === '"') { quoted = !quoted; continue }
    if (char === ',' && !quoted) { cells.push(cell.trim()); cell = ''; continue }
    cell += char
  }
  cells.push(cell.trim())
  return cells
}

export function parseCsvText(text: string, offices: Office[], clients: Client[], existingInvoiceNumbers: Set<string> = new Set()): CsvParseResult {
  const cleaned = text.replace(/^\uFEFF/, '').trim()
  const lines = cleaned ? cleaned.split(/\r?\n/) : []
  const headers = lines[0] ? splitCsvLine(lines[0]) : []
  const required = ['officeId', 'clientId', 'invoiceNumber', 'dueDate', 'outstandingInr']
  const missing = required.filter((header) => !headers.includes(header))
  if (missing.length) return { rows: [], errors: [`Missing required columns: ${missing.join(', ')}`] }
  const indexes = Object.fromEntries(headers.map((header, index) => [header, index])) as Record<string, number>
  const cell = (cells: string[], header: string) => {
    const index = indexes[header]
    return index === undefined ? '' : cells[index] ?? ''
  }
  const seen = new Set(existingInvoiceNumbers)
  const officeIds = new Set(offices.map((office) => office.id))
  const clientOfficeKeys = new Set(clients.map((client) => `${client.officeId}:${client.id}`))
  const rows: StagedRow[] = []
  let rowIndex = 0
  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex] ?? ''
    if (!line) continue
    const cells = splitCsvLine(line)
    const invoiceNumber = cell(cells, 'invoiceNumber')
    const officeId = cell(cells, 'officeId')
    const clientId = cell(cells, 'clientId')
    const dueDate = cell(cells, 'dueDate')
    const suppliedInvoiceDate = cell(cells, 'invoiceDate')
    const currency = cell(cells, 'currency') || 'INR'
    const gstin = cell(cells, 'gstin') || 'DEMO-PENDING'
    const placeOfSupply = cell(cells, 'placeOfSupply') || 'Demo'
    const amountValue = cell(cells, 'outstandingInr')
    const errors: string[] = []
    if (!officeIds.has(officeId)) errors.push(`officeId: unknown office ${officeId || '(empty)'}`)
    if (!clientOfficeKeys.has(`${officeId}:${clientId}`)) errors.push(`clientId: client is not assigned to ${officeId || '(empty)'}`)
    if (!invoiceNumber) errors.push('invoiceNumber: required')
    if (seen.has(invoiceNumber)) errors.push('invoiceNumber: duplicate in this batch or existing records')
    if (invoiceNumber) seen.add(invoiceNumber)
    if (currency !== 'INR') errors.push('currency: only INR is supported in this prototype')
    let amount = { currency: 'INR' as const, paise: 0 }
    try { amount = parseInr(amountValue) } catch { errors.push('outstandingInr: enter a valid INR amount') }
    let normalizedDueDate = dueDate
    try { normalizedDueDate = isoDate(dueDate) } catch { errors.push('dueDate: use YYYY-MM-DD') }
    let invoiceDate = suppliedInvoiceDate
    if (!invoiceDate && normalizedDueDate) {
      try { invoiceDate = addDays(normalizedDueDate, -30) } catch { invoiceDate = '' }
    }
    if (invoiceDate) {
      try { invoiceDate = isoDate(invoiceDate) } catch { errors.push('invoiceDate: use YYYY-MM-DD') }
    }
    rows.push({ rowId: `row-${rowIndex + 1}`, invoiceNumber, officeId, clientId, amount, invoiceDate, dueDate: normalizedDueDate, currency: 'INR', gstin, placeOfSupply, valid: errors.length === 0, errors })
    rowIndex += 1
  }
  return { rows, errors: [] }
}
