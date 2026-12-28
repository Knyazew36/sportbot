import { capitalize } from '@/shared/lib/format'
import { useAttendanceWeeks } from '@/shared/local/entities/stats'

import { type Period, PERIOD_BEFORE_TEXT, PERIOD_TEXT, PERIOD_WEEKS } from './periods'
import { SectionSkeleton } from './SectionSkeleton'
import { TrendSection } from './TrendSection'
import { foldMonths, splitPeriods, sumOf, weekBars } from './week-points'

const percentOf = (done: number, planned: number) => Math.min(100, Math.round((done / planned) * 100))

// Посещаемость за период — порт widgets/stats/AttendanceSection.tsx: итог крупно, ниже — по неделям. Столбец —
// тренировки в штуках: бледный фон — сколько было по расписанию, заливка — сколько сделано. Процент недели из трёх
// тренировок принимал бы всего четыре значения и рисовал пилу. userId — статистика друга
export const AttendanceSection = ({ period, userId }: { period: Period; userId?: number }) => {
  const weeks = useAttendanceWeeks(PERIOD_WEEKS[period] * 2, userId)
  const { cur, prev } = splitPeriods(weeks.data ?? [], PERIOD_WEEKS[period])
  const done = sumOf(cur, w => w.done)
  const planned = sumOf(cur, w => w.planned)
  const plannedBefore = prev ? sumOf(prev, w => w.planned) : 0
  const monthly = period === 'year'
  // Неделя без дней плана (пауза, ещё не начали) — не ноль, а «нет данных»: столбца у неё нет
  const { data, initial } = weekBars(
    (monthly ? foldMonths(cur) : cur).filter(w => w.planned > 0),
    monthly,
    w => ({
      text: `${w.done} из ${w.planned} тренировок`,
      head: `${w.done} из ${w.planned}`,
      value: w.done,
      cap: w.planned,
    }),
  )

  if (weeks.isPending) return <SectionSkeleton shape='chart' />

  return (
    <TrendSection
      title='Посещаемость'
      aside={PERIOD_TEXT[period]}
      note={`Сколько тренировок по расписанию сделано. Дни на паузе не считаются. Бледный столбец — план ${monthly ? 'месяца' : 'недели'}, синий — сделано.`}
      unit='%'
      barUnit=''
      headline={planned ? percentOf(done, planned) : undefined}
      caption={planned ? `${done} из ${planned} тренировок` : undefined}
      conclusion={
        planned > 0 && prev && plannedBefore > 0
          ? capitalize(
              `${PERIOD_BEFORE_TEXT[period]} было ${percentOf(
                sumOf(prev, w => w.done),
                plannedBefore,
              )}%.`,
            )
          : undefined
      }
      data={data}
      initial={initial}
      hint={monthly ? 'нажми на месяц' : 'нажми на неделю'}
      empty='График появится после двух недель с тренировками по расписанию.'
    />
  )
}
