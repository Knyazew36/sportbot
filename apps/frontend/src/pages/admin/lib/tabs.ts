import type { useAdminCounters } from '@sportbot/api/entities/admin'

type Counters = ReturnType<typeof useAdminCounters>['data']

export type Tab = 'overview' | 'moderation' | 'complaints' | 'programs' | 'catalog' | 'templates' | 'users' | 'news' | 'import' | 'settings'

export const TAB_VALUES: Tab[] = [
  'overview',
  'moderation',
  'complaints',
  'programs',
  'catalog',
  'templates',
  'users',
  'news',
  'import',
  'settings',
]

// Сначала общая картина, за ней то, что ждёт реакции: заявки, жалобы и программы пользователей со счётчиками
export const adminTabs = (counters: Counters): { value: Tab; label: string; count?: number }[] => [
  { value: 'overview', label: 'Обзор' },
  { value: 'moderation', label: 'Модерация', count: counters?.requests || undefined },
  { value: 'complaints', label: 'Жалобы', count: counters?.complaints || undefined },
  { value: 'programs', label: 'Публикации', count: counters?.programReviews || undefined },
  { value: 'catalog', label: 'Справочник' },
  { value: 'templates', label: 'Шаблоны' },
  { value: 'users', label: 'Пользователи', count: counters?.users || undefined },
  { value: 'news', label: 'Новости' },
  { value: 'import', label: 'Импорт' },
  { value: 'settings', label: 'Настройки' },
]
