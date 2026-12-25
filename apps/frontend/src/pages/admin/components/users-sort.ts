import type { AdminUsersSort } from '@sportbot/api/entities/admin'

export const USERS_SORT: { value: AdminUsersSort; label: string }[] = [
  { value: 'active', label: 'Активные' },
  { value: 'recent', label: 'Недавние' },
  { value: 'new', label: 'Новые' },
]
