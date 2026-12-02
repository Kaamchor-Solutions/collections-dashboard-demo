import type { QueueFilters } from './types'

export const EMPTY_QUEUE_FILTERS: QueueFilters = {
  officeId: '',
  aging: '',
  owner: '',
  contact: '',
  state: '',
  promise: '',
  search: '',
}

export function emptyQueueFilters(): QueueFilters {
  return { ...EMPTY_QUEUE_FILTERS }
}
