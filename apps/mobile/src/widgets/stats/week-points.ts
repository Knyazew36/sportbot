import { formatDate } from '@/shared/lib/format'
import type { TrendBar } from '@/shared/ui/kit/BarTrend'

// Порт widgets/stats/week-points.ts: недели статистики — в периоды, месяцы и столбцы графика

type Week = { weekStart: string }

const mondayOf = (now: Date) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7))

/**
 * Ряд из двух периодов подряд: текущий (последние weeks недель) и такой же прошлый — для сравнения.
 * prev — null, если прошлый период неполный: недели до регистрации сервер не отдаёт
 */
export const splitPeriods = <T>(list: T[], weeks: number) => ({
  cur: list.slice(-weeks),
  prev: list.length >= weeks * 2 ? list.slice(0, list.length - weeks) : null,
})

/** Недели года — в месяцы: 52 столбца на телефоне не разглядеть. Числовые поля недель одного месяца складываются */
export const foldMonths = <T extends Week>(list: T[]): T[] => {
  const months = new Map<string, T>()
  for (const week of list) {
    const key = week.weekStart.slice(0, 7)
    const sum = months.get(key)
    if (!sum) {
      months.set(key, { ...week })
      continue
    }
    for (const [field, value] of Object.entries(week))
      if (typeof value === 'number') (sum as Record<string, unknown>)[field] = (sum[field as keyof T] as number) + value
  }
  return [...months.values()]
}

/**
 * Недели (или месяцы) в столбцы графика. Текущий интервал ещё идёт: заштрихован и до нажатия не выбран —
 * иначе в понедельник статистика встречала бы «0 кг». Выбран последний завершённый
 */
export const weekBars = <T extends Week>(
  list: T[],
  monthly: boolean,
  view: (week: T) => { text: string; value: number; cap?: number; head?: string },
) => {
  const monday = mondayOf(new Date())
  const current = formatDate(monday, monthly ? 'yyyy-MM' : 'yyyy-MM-dd')
  const data = list.map((w): TrendBar => {
    const pending = (monthly ? w.weekStart.slice(0, 7) : w.weekStart) === current
    const label = monthly ? formatDate(w.weekStart, 'LLL') : `с ${formatDate(w.weekStart, 'd MMM')}`
    const name = monthly ? formatDate(w.weekStart, 'LLLL') : `неделя ${label}`
    const { text, ...bar } = view(w)
    return { ...bar, label, pending, title: `${pending ? `${name}, ещё идёт` : name} · ${text}` }
  })
  return { data, initial: data.at(-1)?.pending && data.length > 1 ? data.length - 2 : undefined }
}

/** Сравнение с прошлым периодом словами: «на 8% больше, чем за прошлые 3 месяца»; null — сравнивать не с чем */
export const changeText = (now: number, before: number | null, beforeText: string) => {
  if (before == null || before <= 0) return null
  const percent = Math.round((now / before - 1) * 100)
  // Пара процентов — шум, а не изменение
  if (Math.abs(percent) < 3) return `как и ${beforeText}`
  return `на ${Math.abs(percent)}% ${percent > 0 ? 'больше' : 'меньше'}, чем ${beforeText}`
}

export const sumOf = <T>(list: T[], pick: (item: T) => number) => list.reduce((sum, item) => sum + pick(item), 0)
