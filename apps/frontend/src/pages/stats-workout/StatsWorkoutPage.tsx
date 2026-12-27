import { useParams, useSearchParams } from 'react-router'

import { useWorkout, useWorkoutSummary } from '@sportbot/api/entities/workout'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { WorkoutRecords } from '@/widgets/workout-records/WorkoutRecords'
import { SummaryHealth } from '@/widgets/workout-summary/SummaryHealth'
import { SummaryTiming } from '@/widgets/workout-summary/SummaryTiming'
import { WorkoutProtocol } from '@/widgets/workout-summary/WorkoutProtocol'

import { WorkoutFacts } from './components/WorkoutFacts'
import { WorkoutStatsFooter } from './components/WorkoutStatsFooter'

// Прошедшая тренировка из календаря посещений: что сделано, рекорды того дня, время, журнал.
// В отличие от итога сразу после тренировки здесь нет серии и заминки — только разбор и правка
const StatsWorkoutPage = () => {
  const workoutId = Number(useParams().workoutId)
  const [params] = useSearchParams()
  const month = params.get('month')
  // Пришли с разводящей дня (в тот день тренировок несколько) — туда и возвращаемся
  const day = params.get('day')
  const summary = useWorkoutSummary(workoutId)
  const workout = useWorkout(workoutId)
  // Назад — на разводящую дня или в посещения на тот же месяц календаря
  const back = day
    ? buildPath(ROUTES.STATS_DAY, { date: day })
    : `${ROUTES.STATS}?tab=attendance${month ? `&month=${month}` : ''}`

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={back}
          title={summary.data?.complexName ?? 'Тренировка'}
          subtitle={workout.data ? formatDate(workout.data.date, 'EEEE, d MMMM') : undefined}
        />
      }
      footer={
        summary.data && (
          <WorkoutStatsFooter
            workoutId={workoutId}
            back={back}
          />
        )
      }
      className='gap-6 pt-4 pb-10'
    >
      <QueryScreen query={summary}>
        {s => (
          <>
            <WorkoutFacts
              summary={s}
              // Те же day/month — правка вернёт сюда же, а отсюда — туда, откуда пришли
              editTo={`${buildPath(ROUTES.WORKOUT_EDIT, { workoutId })}?${params.toString()}`}
            />

            {s.records.length > 0 && (
              <SoftSection
                title='Рекорды'
                aside={s.records.length}
              >
                <WorkoutRecords records={s.records} />
              </SoftSection>
            )}

            {s.timing && <SummaryTiming timing={s.timing} />}

            {s.health && <SummaryHealth health={s.health} />}

            <WorkoutProtocol workoutId={workoutId} />
          </>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default StatsWorkoutPage
