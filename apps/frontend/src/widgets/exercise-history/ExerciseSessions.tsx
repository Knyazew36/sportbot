import { type ProgressUnit, sessionRestsText, sessionSetText, useProgressSessions } from '@sportbot/api/entities/stats'
import type { WeightMode } from '@sportbot/api/lib/weight-mode'
import { formatDate } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { Text } from '@/shared/ui/kit/Typography'

type ExerciseSessionsProps = { exerciseId: number; unit: ProgressUnit; weightMode: WeightMode; userId?: number }

// История тренировок с упражнением: все подходы, лучший выделен, у рекорда — подпись, под подходами — отдых.
// Порциями, новые сверху. Общая для статистики упражнения и шторки «Прошлый раз» на тренировке
export const ExerciseSessions = ({ exerciseId, unit, weightMode, userId }: ExerciseSessionsProps) => {
  const sessions = useProgressSessions(exerciseId, userId)

  return (
    <div className='flex flex-col gap-2'>
      <QueryScreen
        query={sessions}
        className=''
      >
        {d => (
          <RowGroup>
            {d.pages
              .flatMap(p => p.items ?? [])
              .map(s => {
                const rests = sessionRestsText(s.sets)
                return (
                  <Row
                    key={s.id}
                    title={formatDate(s.date, 'd MMMM')}
                    trail={
                      s.isRecord ? (
                        <Text
                          as='span'
                          size='xs'
                          className='text-sb-gold font-semibold'
                        >
                          {s.superset ? 'суперсет, рекорд' : 'рекорд'}
                        </Text>
                      ) : s.superset ? (
                        <Text
                          as='span'
                          size='xs'
                          className='text-sb-ink/55'
                        >
                          суперсет
                        </Text>
                      ) : undefined
                    }
                    meta={
                      <>
                        <Text
                          as='span'
                          size='sm'
                          className='flex flex-wrap gap-x-3 tabular-nums'
                        >
                          {s.sets.map((set, i) => (
                            <span
                              key={i}
                              className={cn(i === s.bestIndex && 'text-sb-ink font-semibold')}
                            >
                              {sessionSetText(set, unit, weightMode)}
                            </span>
                          ))}
                        </Text>
                        {rests && <span className='mt-1 block tabular-nums'>{rests}</span>}
                      </>
                    }
                  />
                )
              })}
          </RowGroup>
        )}
      </QueryScreen>
      <LoadMore query={sessions} />
    </div>
  )
}
