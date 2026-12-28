import type { FastingStreakMode } from '@sportbot/api/entities/fasting'

// SoftTabs работает со строками — число минут переводим на входе и выходе
export const REMIND_BEFORE = [
  { value: '0', label: 'Не надо' },
  { value: '15', label: '15 мин' },
  { value: '30', label: '30 мин' },
  { value: '60', label: 'Час' },
] as const

export const STREAK_MODES: readonly { value: FastingStreakMode; label: string }[] = [
  { value: 'WEEKLY', label: 'Дней в неделю' },
  { value: 'DAILY', label: 'Каждый день' },
]

export const FORM_ID = 'fasting-setup'
