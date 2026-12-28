import { pluralize } from '@front-cmdt/utils/pluralize'

import { WORKOUT_FORMS } from '@/shared/lib/plural-forms'
import { useTonnageWeeks } from '@/shared/local/entities/stats'

import { type Period, PERIOD_BEFORE_TEXT, PERIOD_TEXT, PERIOD_WEEKS } from './periods'
import { SectionSkeleton } from './SectionSkeleton'
import { TrendSection } from './TrendSection'
import { changeText, foldMonths, splitPeriods, sumOf, weekBars } from './week-points'

const kg = (value: number) => `${Math.round(value).toLocaleString('ru-RU')} кг`

// Сколько поднято за период — порт widgets/stats/TonnageSection.tsx: итог крупно, вывод фразой, ниже — столбцы
// по неделям (за год — по месяцам). Запрашиваем два периода подряд: второй нужен для сравнения. userId — статистика друга
export const TonnageSection = ({ period, userId }: { period: Period; userId?: number }) => {
  const weeks = useTonnageWeeks(PERIOD_WEEKS[period] * 2, userId)
  const { cur, prev } = splitPeriods(weeks.data ?? [], PERIOD_WEEKS[period])
  const total = sumOf(cur, w => w.tonnage)
  const workouts = sumOf(cur, w => w.workouts)
  // Среднее — по завершённым неделям: текущая ещё идёт и занизила бы его
  const full = cur.slice(0, -1)
  const average = full.length ? sumOf(full, w => w.tonnage) / full.length : null
  const before = prev && sumOf(prev, w => w.tonnage) / prev.length
  const monthly = period === 'year'
  const { data, initial } = weekBars(monthly ? foldMonths(cur) : cur, monthly, w => ({
    text: kg(w.tonnage),
    value: w.tonnage,
  }))

  // Не тренировались с весом — блока нет, нулевой график ни о чём не говорит
  if (weeks.isPending) return <SectionSkeleton shape='chart' />
  if (!total) return null

  const change = average != null ? changeText(average, before, PERIOD_BEFORE_TEXT[period]) : null

  return (
    <TrendSection
      title='Поднято'
      aside={PERIOD_TEXT[period]}
      note={`Вес × повторы по всем подходам. Столбцы — по ${monthly ? 'месяцам' : 'неделям'}, от нуля.`}
      unit='кг'
      headline={total.toLocaleString('ru-RU')}
      caption={`за ${pluralize(workouts, WORKOUT_FORMS)}${workouts ? `, ${kg(total / workouts)} за тренировку` : ''}`}
      conclusion={average != null ? `В среднем ${kg(average)} в неделю${change ? ` — ${change}` : ''}.` : undefined}
      data={data}
      initial={initial}
      average={monthly ? undefined : (average ?? undefined)}
      hint={monthly ? 'нажми на месяц' : 'нажми на неделю'}
      empty='Пока мало недель для графика.'
    />
  )
}
