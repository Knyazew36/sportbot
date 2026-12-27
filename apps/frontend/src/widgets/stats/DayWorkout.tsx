import type { StatsDay } from '@sportbot/api/entities/stats'
import { durationText, isTimed, type Measure } from '@sportbot/api/lib/measure'
import { pairPrefix, sideSuffix, type WeightMode } from '@sportbot/api/lib/weight-mode'

import { ExerciseClusters } from '@/shared/ui/kit/ExerciseClusters'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { Text } from '@/shared/ui/kit/Typography'

// «50 × 10, 10, 9» — вес один на все подходы; иначе каждый подход «вес × повторы». Без веса — только повторы,
// на время — «45 с, 50 с»
const setsText = (sets: { weight: number; reps: number }[], measure: Measure, mode: WeightMode) => {
  if (!sets.length) return '—'
  if (isTimed(measure)) return sets.map(s => durationText(s.reps)).join(', ')
  const weights = new Set(sets.map(s => s.weight))
  const reps = sets.map(s => s.reps).join(', ')
  if (weights.size === 1) {
    const [w] = weights
    return (w ? `${pairPrefix(mode)}${String(w).replace('.', ',')} × ${reps}` : reps) + sideSuffix(mode)
  }
  return (
    sets
      .map(s => (s.weight ? `${pairPrefix(mode)}${String(s.weight).replace('.', ',')}×${s.reps}` : s.reps))
      .join(', ') + sideSuffix(mode)
  )
}

type DayWorkoutProps = { workout: StatsDay['workouts'][number] }

// Одна тренировка дня: комплекс и подходы по упражнениям — в календаре посещений и в шторке серии
export const DayWorkout = ({ workout }: DayWorkoutProps) => (
  <div className='flex flex-col gap-2'>
    <Text
      size='sm'
      className='text-sb-ink/55 px-2'
    >
      {workout.complexName}
      {workout.unplanned && ', внеплановая'}
    </Text>
    <RowGroup>
      <ExerciseClusters items={workout.exercises}>
        {e => (
          <Row
            key={e.name}
            title={<span className={e.done ? undefined : 'text-sb-ink/55'}>{e.name}</span>}
            meta={<span className='tabular-nums'>{setsText(e.sets, e.measure, e.weightMode)}</span>}
          />
        )}
      </ExerciseClusters>
    </RowGroup>
  </div>
)
