import type { InvoiceStatus, WorkflowState } from './types'

export const activeWorkflowStates: WorkflowState[] = ['ready', 'contact-in-progress', 'promise-to-pay', 'disputed', 'escalated']
export const terminalInvoiceStates: InvoiceStatus[] = ['paid', 'closed', 'cancelled', 'written-off']

export function isTerminalInvoice(status: InvoiceStatus): boolean {
  return terminalInvoiceStates.includes(status)
}

export function stateLabel(state: WorkflowState): string {
  return ({ 'awaiting-validation': 'Awaiting validation', ready: 'Ready for follow-up', 'contact-in-progress': 'Contact in progress', 'promise-to-pay': 'Promise to pay', disputed: 'Dispute open', escalated: 'Escalated', paid: 'Paid', closed: 'Closed' } as Record<WorkflowState, string>)[state]
}

export function invoiceStatusLabel(status: InvoiceStatus): string {
  return ({ open: 'Open', 'partially-paid': 'Partially paid', paid: 'Paid', closed: 'Closed', cancelled: 'Cancelled', 'written-off': 'Written off' } as Record<InvoiceStatus, string>)[status]
}
