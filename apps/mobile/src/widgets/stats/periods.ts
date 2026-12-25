import { router, useLocalSearchParams } from 'expo-router'

// Период статистики один на экран — порт widgets/stats/periods.ts: от него зависят прогресс, посещаемость и вес тела.
// Живёт в параметрах экрана (?period=), чтобы пережить переход на страницу упражнения и обратно
export const PERIODS = [
  { value: 'month', label: '1 мес' },
  { value: 'quarter', label: '3 мес' },
  { value: 'year', label: 'Год' },
] as const
export type Period = (typeof PERIODS)[number]['value']

// Период — календарные недели, считая текущую: одно и то же окно у прогресса, рекордов, тоннажа,
// посещаемости и мышц. Раньше «за месяц» значило 31 день в одном блоке, 5 недель в другом и 4 в третьем
export const PERIOD_WEEKS: Record<Period, number> = { month: 5, quarter: 13, year: 52 }

/** Дней в периоде до сегодня включительно: от понедельника первой недели. Для запросов, где период задан днями */
export const periodDays = (period: Period, now = new Date()) =>
  7 * (PERIOD_WEEKS[period] - 1) + ((now.getDay() + 6) % 7) + 1

/** Период словами для подписей: «за месяц», «за 3 месяца», «за год» */
export const PERIOD_TEXT: Record<Period, string> = { month: 'за месяц', quarter: 'за 3 месяца', year: 'за год' }

/** С чем сравниваем период: «…чем за прошлые 3 месяца» */
export const PERIOD_BEFORE_TEXT: Record<Period, string> = {
  month: 'за прошлый месяц',
  quarter: 'за прошлые 3 месяца',
  year: 'за прошлый год',
}

const DEFAULT_PERIOD: Period = 'quarter'

const isPeriod = (value: string | undefined): value is Period => PERIODS.some(p => p.value === value)

/** Период из параметров экрана; setParams не кладёт новый экран в стек — «Назад» не листает периоды */
export const usePeriod = () => {
  const { period: raw } = useLocalSearchParams<{ period?: string }>()
  const period = isPeriod(raw) ? raw : DEFAULT_PERIOD
  const setPeriod = (next: Period) => router.setParams({ period: next })
  return [period, setPeriod] as const
}
