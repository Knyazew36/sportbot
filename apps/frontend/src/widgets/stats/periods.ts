import { useSearchParams } from 'react-router'

// Период статистики один на страницу: от него зависят прогресс, посещаемость и вес тела.
// Живёт в адресе (?period=), чтобы пережить переход на страницу упражнения и обратно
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

export const DEFAULT_PERIOD: Period = 'quarter'

/** Сколько последних рекордов показывает блок на вкладке «Прогресс» */
export const RECORDS_LAST = 5

const isPeriod = (value: string | null): value is Period => PERIODS.some(p => p.value === value)

/** Период из адреса; меняется без новой записи в истории — «Назад» не листает периоды */
export const usePeriod = () => {
  const [params, setParams] = useSearchParams()
  const raw = params.get('period')
  const period = isPeriod(raw) ? raw : DEFAULT_PERIOD
  const setPeriod = (next: Period) =>
    setParams(
      prev => {
        prev.set('period', next)
        return prev
      },
      { replace: true },
    )
  return [period, setPeriod] as const
}
