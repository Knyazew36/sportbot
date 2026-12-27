import { DumbbellIcon, LayersIcon, TimerIcon } from 'lucide-react'

import type { WeekDot } from '@/shared/ui/kit/WeekDots'

export const DEMO_FACTS = [
  { icon: DumbbellIcon, text: '6 упражнений' },
  { icon: LayersIcon, text: '22 подхода' },
  { icon: TimerIcon, text: 'около 55 мин' },
]

export const DEMO_WEEK: WeekDot[] = [
  { key: 'mo', label: 'Пн', number: 21, mark: 'done', ariaLabel: '21 декабря: тренировка', onClick: () => {} },
  { key: 'tu', label: 'Вт', number: 22, mark: 'rest', ariaLabel: '22 декабря: отдых' },
  { key: 'we', label: 'Ср', number: 23, mark: 'paused', ariaLabel: '23 декабря: пауза' },
  { key: 'th', label: 'Чт', number: 24, mark: 'rest', ariaLabel: '24 декабря: отдых' },
  { key: 'fr', label: 'Пт', number: 25, mark: 'missed', ariaLabel: '25 декабря: пропуск' },
  { key: 'sa', label: 'Сб', number: 26, mark: 'plan', isToday: true, ariaLabel: '26 декабря: по плану' },
  { key: 'su', label: 'Вс', number: 27, mark: 'plan', ariaLabel: '27 декабря: по плану' },
]

export const DEMO_EXERCISES = [
  { name: 'Жим лёжа', plan: '4 × 8' },
  { name: 'Жим гантелей под углом', plan: '4 × 10' },
  { name: 'Сведения в кроссовере', plan: '3 × 12' },
  { name: 'Французский жим', plan: '4 × 10' },
]

/** Короткая полоса — сегментами, длинная (больше 12) — сплошной */
export const DEMO_PROGRESS = {
  short: { total: 6, done: 2 },
  long: { total: 16, done: 7 },
}
