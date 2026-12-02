import type { CollectionAccount, Role } from './types'

export function canViewAccount(role: Role, branchOfficeId: string, account: CollectionAccount): boolean {
  return role !== 'branch' || account.officeId === branchOfficeId
}

export function canMutateAccount(role: Role, branchOfficeId: string, account: CollectionAccount): boolean {
  return role === 'central' || (role === 'branch' && account.officeId === branchOfficeId && account.workflowOwnerRole === 'branch')
}

export function canApplyBatch(role: Role): boolean {
  return role === 'central'
}
