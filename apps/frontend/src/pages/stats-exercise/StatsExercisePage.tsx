import { useParams, useSearchParams } from 'react-router'

import { useState } from 'react'

import { PROGRESS_UNIT, useProgress } from '@sportbot/api/entities/stats'
import type { StatsProgressPointResponseDto } from '@sportbot/api/generated/model'
import { formatDate } from '@/shared/lib/format'
import { durationText } from '@sportbot/api/lib/measure'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { StepChart } from '@/shared/ui/kit/StepChart'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet'
import { statsHome } from '@/widgets/stats/links'
import { PeriodBar } from '@/widgets/stats/PeriodBar'
import { periodDays, PERIOD_TEXT, usePeriod } from '@/widgets/stats/periods'

import { E1rmCard } from './components/E1rmCard'
import { E1rmSheet } from './components/E1rmSheet'
import { ProgressHeadline } from './components/ProgressHeadline'
import { RelativeStrength } from './components/RelativeStrength'
import { SessionsSection } from './components/SessionsSection'

// Сервер отдаёт точку на каждую тренировку, а на графике день — одна точка, иначе даты на оси повторяются
const bestPerDay = (points: StatsProgressPointResponseDto[]) =>
  points.reduce<StatsProgressPointResponseDto[]>((days, p) => {
    const prev = days.at(-1)
    if (prev?.date.slice(0, 10) !== p.date.slice(0, 10)) days.push(p)
    else if (p.value > prev.value) days[days.length - 1] = p
    return days
  }, [])

// Прогресс одного упражнения: лучший подход, рост за период, график, история тренировок.
// Расчётный 1ПМ — сразу на кнопке, в шторке — как считается и насколько точен. userId — статистика друга
const StatsExercisePage = () => {
  const exerciseId = Number(useParams().exerciseId)
  const userId = Number(useSearchParams()[0].get('userId')) || undefined
  const [period] = usePeriod()
  const progress = useProgress(exerciseId, periodDays(period), userId)
  const [e1rmOpen, setE1rmOpen] = useState(false)
  const [techniqueOpen, setTechniqueOpen] = useState(false)

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={statsHome(userId, period)}
          title={progress.data?.name ?? 'Упражнение'}
          subtitle='прогресс'
        />
      }
      className='gap-6 pt-4 pb-10'
    >
      <PeriodBar />
      <QueryScreen
        query={progress}
        isEmpty={d => !d.summary}
        empty={{
          title: 'Пока нечего показать',
          description: 'Прогресс появится после тренировки с записанными подходами.',
        }}
      >
        {d => {
          const unit = PROGRESS_UNIT[d.unit].short
          // На талоне — лучшая оценка за период, а если в периоде не делали — последняя
          const e1rm = d.e1rm?.best ?? d.e1rm?.current
          const e1rmPoints = d.e1rm?.points ?? []
          const days = bestPerDay(d.points)
          // Куда идёт оценка за период: последняя тренировка против первой
          const e1rmTrend = e1rmPoints.length > 1 ? e1rmPoints.at(-1)!.value - e1rmPoints[0]!.value : null
          return (
            <>
              <ProgressHeadline
                summary={d.summary!}
                points={d.points}
                periodText={PERIOD_TEXT[period]}
              />
              {e1rm && (
                <div className='px-gutter flex flex-col gap-2'>
                  <E1rmCard
                    e1rm={e1rm}
                    label={d.e1rm?.best ? `лучший ${PERIOD_TEXT[period]}` : 'по последней тренировке'}
                    trend={e1rmTrend}
                    periodText={PERIOD_TEXT[period]}
                    onOpen={() => setE1rmOpen(true)}
                  />
                  {!userId && <RelativeStrength e1rm={e1rm.value} />}
                </div>
              )}
              <SoftSection
                title='График'
                aside={PROGRESS_UNIT[d.unit].aside}
              >
                <Tile>
                  {days.length > 1 ? (
                    <StepChart
                      data={days.map(p => ({
                        label: formatDate(p.date, 'd MMM'),
                        title: formatDate(p.date, 'd MMMM'),
                        value: p.value,
                      }))}
                      unit={d.unit === 'sec' ? '' : unit}
                      format={d.unit === 'sec' ? durationText : undefined}
                      className='-mx-2'
                    />
                  ) : (
                    <Text
                      size='sm'
                      className='text-sb-ink/55'
                    >
                      За этот период тренировок мало для графика.
                    </Text>
                  )}
                </Tile>
              </SoftSection>
              <SessionsSection
                exerciseId={exerciseId}
                unit={d.unit}
                weightMode={d.weightMode}
                userId={userId}
              />
              <div className='px-gutter'>
                <SoftButton
                  variant='tonal'
                  className='w-full'
                  onClick={() => setTechniqueOpen(true)}
                >
                  Техника выполнения
                </SoftButton>
              </div>
              <ExerciseSheet
                exercise={techniqueOpen ? { id: exerciseId, name: d.name } : null}
                onOpenChange={setTechniqueOpen}
              />
              {d.e1rm && (
                <E1rmSheet
                  open={e1rmOpen}
                  onOpenChange={setE1rmOpen}
                  e1rm={d.e1rm}
                  periodText={PERIOD_TEXT[period]}
                />
              )}
            </>
          )
        }}
      </QueryScreen>
    </Screen>
  )
}

export default StatsExercisePage
