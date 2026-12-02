export type Role = 'leadership' | 'central' | 'branch'
export type SourceKind = 'simulated' | 'uploaded' | 'manual' | 'integrated' | 'missing'
export type Freshness = 'fresh' | 'stale' | 'missing'
export type WorkflowState = 'awaiting-validation' | 'ready' | 'contact-in-progress' | 'promise-to-pay' | 'disputed' | 'escalated' | 'paid' | 'closed'
export type InvoiceStatus = 'open' | 'partially-paid' | 'paid' | 'closed' | 'cancelled' | 'written-off'
export type TimelineType = 'system' | 'contact' | 'promise' | 'dispute' | 'handoff' | 'payment' | 'message' | 'note' | 'approval'

export interface Money {
  currency: 'INR'
  paise: number
}

export interface Office {
  id: string
  city: string
  name: string
  region: string
  focus: string
  accent: string
}

export interface Client {
  id: string
  officeId: string
  name: string
  industry: string
  contactName: string
  contactRole: string
  annualValue: Money
}

export interface Invoice {
  id: string
  accountId: string
  officeId: string
  clientId: string
  number: string
  invoiceDate: string
  dueDate: string
  amount: Money
  outstanding: Money
  tax: Money
  gstin: string
  placeOfSupply: string
  status: InvoiceStatus
  source: SourceKind
  documentIds: string[]
  irn?: string
}

export interface CollectionAccount {
  id: string
  clientId: string
  officeId: string
  workflowOwnerId: string
  workflowOwnerName: string
  workflowOwnerRole: Role
  escalationSponsor?: string
  state: WorkflowState
  nextAction: string
  nextActionDue?: string
  noActionReason?: string
  contactCoverage: 'none' | 'partial' | 'covered'
  lastContactAt?: string
  clientRisk: 'low' | 'medium' | 'high'
  promiseState: 'none' | 'active' | 'broken' | 'kept'
  disputeState: 'none' | 'open' | 'resolved'
  escalationLevel: 'none' | 'watch' | 'executive'
  invoiceIds: string[]
  tags: string[]
}

export interface TimelineEvent {
  id: string
  accountId: string
  invoiceId?: string
  at: string
  actor: string
  actorRole: Role | 'system'
  type: TimelineType
  title: string
  detail: string
  channel?: 'phone' | 'email' | 'whatsapp' | 'system' | 'portal'
  outcome?: string
  priorOwner?: string
  nextOwner?: string
  nextAction?: string
  dueAt?: string
  source?: SourceKind
}

export interface DocumentRecord {
  id: string
  invoiceId: string
  accountId: string
  label: string
  kind: 'invoice-scan' | 'purchase-order' | 'correspondence' | 'delivery-proof'
  fileName: string
  mimeType: 'application/pdf' | 'image/png' | 'image/jpeg'
  assetPath?: string
  source: SourceKind
  status: 'available' | 'missing' | 'unsupported'
  uploadedAt: string
  sizeLabel: string
}

export interface BankBalance {
  id: string
  bankName: string
  accountLabel: string
  balance: Money
  asOf: string
  source: SourceKind
  freshness: Freshness
  officeId?: string
}

export interface DemoEntities {
  offices: Office[]
  clients: Client[]
  invoices: Invoice[]
  accounts: CollectionAccount[]
  events: TimelineEvent[]
  documents: DocumentRecord[]
  banks: BankBalance[]
}

export interface QueueFilters {
  officeId: string
  aging: string
  owner: string
  contact: string
  state: string
  promise: string
  search: string
}

export interface StagedRow {
  rowId: string
  invoiceNumber: string
  officeId: string
  clientId: string
  amount: Money
  invoiceDate: string
  dueDate: string
  currency: 'INR'
  gstin: string
  placeOfSupply: string
  valid: boolean
  errors: string[]
}

export interface StagedBatch {
  id: string
  fileName: string
  createdAt: string
  rows: StagedRow[]
  status: 'staged' | 'approved' | 'rejected'
}

export interface AssistantMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  sourceIds?: string[]
  asOf?: string
}

export interface DemoState {
  entities: DemoEntities
  perspective: Role
  branchOfficeId: string
  clockIso: string
  filters: QueueFilters
  stagedBatch?: StagedBatch
  assistantHistory: AssistantMessage[]
}

export type DemoCommand =
  | { type: 'reset' }
  | { type: 'set-perspective'; perspective: Role; branchOfficeId?: string }
  | { type: 'set-filters'; filters: Partial<QueueFilters> }
  | { type: 'record-contact'; accountId: string; channel: 'phone' | 'email' | 'whatsapp'; outcome: string; nextAction: string; dueAt: string }
  | { type: 'record-promise'; accountId: string; dueAt: string; note: string }
  | { type: 'record-dispute'; accountId: string; reason: string }
  | { type: 'transfer-owner'; accountId: string; ownerId: string; ownerName: string; ownerRole: Role; reason: string }
  | { type: 'record-payment'; invoiceId: string; amount: Money; note: string }
  | { type: 'approve-batch' }
  | { type: 'reject-batch' }
  | { type: 'stage-batch'; batch: StagedBatch }
  | { type: 'advance-clock'; days: number }
  | { type: 'add-assistant-message'; message: AssistantMessage }

export interface CommandResult {
  state: DemoState
  events: TimelineEvent[]
  error?: string
}

export interface PriorityFactor {
  id: string
  label: string
  points: number
  explanation: string
}

export interface PriorityResult {
  score: number
  band: 'critical' | 'high' | 'standard'
  factors: PriorityFactor[]
}
