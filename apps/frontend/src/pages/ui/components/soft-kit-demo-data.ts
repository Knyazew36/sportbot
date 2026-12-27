import {
  BarChart3Icon,
  CalendarDaysIcon,
  DumbbellIcon,
  LayoutGridIcon,
  ListIcon,
  PauseCircleIcon,
  UsersIcon,
} from 'lucide-react'

import type { DayCellMark } from '@/shared/ui/kit/day-marks'

export const DEMO_TABS = [
  { value: 'progress', label: 'Прогресс', icon: BarChart3Icon },
  { value: 'records', label: 'Рекорды', count: 12 },
  { value: 'history', label: 'История' },
] as const

export const DEMO_PERIODS = [
  { value: 'week', label: 'Неделя' },
  { value: 'month', label: 'Месяц' },
  { value: 'quarter', label: '3 месяца' },
  { value: 'all', label: 'Всё' },
] as const

/** Не влезают в 375px: проверка прокрутки */
export const DEMO_MANY_TABS = [
  { value: 'chest', label: 'Грудь' },
  { value: 'back', label: 'Спина' },
  { value: 'legs', label: 'Ноги' },
  { value: 'shoulders', label: 'Плечи' },
  { value: 'arms', label: 'Руки' },
  { value: 'core', label: 'Кор и пресс' },
  { value: 'cardio', label: 'Кардио' },
] as const

export const DEMO_CHIPS = [
  { id: 'gym', label: 'Зал', icon: DumbbellIcon, count: 24 },
  { id: 'home', label: 'Дом', count: 8 },
  { id: 'street', label: 'Улица', count: 5 },
  { id: 'list', label: 'Списком', icon: ListIcon },
  { id: 'grid', label: 'Плиткой', icon: LayoutGridIcon },
]

export const DEMO_NAV = [
  { title: 'Расписание', summary: 'Пн, Ср, Пт в 19:00', icon: CalendarDaysIcon },
  { title: 'Друзья', summary: '2 заявки ждут ответа', icon: UsersIcon, badge: 2 },
  { title: 'Пауза', summary: 'До 3 января', icon: PauseCircleIcon, marked: true },
  { title: 'Статистика', summary: 'Прогресс и рекорды', icon: BarChart3Icon },
]

export const DEMO_STATS = [
  { value: '14', label: 'тренировок' },
  { value: '6 240', unit: 'кг', label: 'поднято за месяц' },
  { value: '92', unit: '%', label: 'посещаемость', to: '/ui' },
]

export const DEMO_BIG_STATS = [
  { value: '1 248 500', unit: 'кг', label: 'за всё время' },
  { value: '58', unit: 'мин', label: 'в среднем' },
]

export const DEMO_WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const MARKS: Partial<Record<number, DayCellMark>> = {
  1: 'done',
  3: 'done',
  5: 'missed',
  8: 'paused',
  10: 'paused',
  12: 'done',
  15: 'plan',
  17: 'plan',
  6: 'rest',
  7: 'rest',
}

/** Две ячейки прошлого месяца и 19 дней текущего */
export const DEMO_MONTH = [
  { key: 'p30', number: 30, mark: 'none' as DayCellMark, outside: true },
  { key: 'p31', number: 31, mark: 'done' as DayCellMark, outside: true },
  ...Array.from({ length: 19 }, (_, i) => ({
    key: `d${i + 1}`,
    number: i + 1,
    mark: MARKS[i + 1] ?? ('none' as DayCellMark),
    outside: false,
  })),
]
