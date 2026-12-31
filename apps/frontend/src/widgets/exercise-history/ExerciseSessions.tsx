import { type ProgressUnit, sessionRestText, sessionSetText, useProgressSessions } from '@sportbot/api/entities/stats'
import type { WeightMode } from '@sportbot/api/lib/weight-mode'
import { formatDate } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Text, Title } from '@/shared/ui/kit/Typography'

type ExerciseSessionsProps = { exerciseId: number; unit: ProgressUnit; weightMode: WeightMode; userId?: number }

// История тренировок с упражнением: карточка на тренировку, подход — строкой (номер, вес и повторы, отдых перед ним),
// лучший выделен, у рекорда — подпись. Порциями, новые сверху. Общая для статистики упражнения и шторки «Прошлый раз» на тренировке
export const ExerciseSessions = ({ exerciseId, unit, weightMode, userId }: ExerciseSessionsProps) => {
  const sessions = useProgressSessions(exerciseId, userId)

  return (
    <div className='flex flex-col gap-2'>
      <QueryScreen
        query={sessions}
        className=''
      >
        {d => (
          <ul className='flex flex-col gap-2'>
            {d.pages
              .flatMap(p => p.items ?? [])
              .map(s => (
                <li
                  key={s.id}
                  className='bg-sb-sheet rounded-tile flex flex-col gap-2 px-2 py-3'
                >
                  <div className='flex items-baseline justify-between gap-3 px-2'>
                    <Title
                      as='h3'
                      size='sm'
                      className='text-sb-ink'
                    >
                      {formatDate(s.date, 'd MMMM')}
                    </Title>
                    {(s.isRecord || s.superset) && (
                      <Text
                        as='span'
                        size='xs'
                        className={s.isRecord ? 'text-sb-gold font-semibold' : 'text-sb-ink/55'}
                      >
                        {[s.superset && 'суперсет', s.isRecord && 'рекорд'].filter(Boolean).join(', ')}
                      </Text>
                    )}
                  </div>
                  <ol className='flex flex-col'>
                    {s.sets.map((set, i) => (
                      <li
                        key={i}
                        className={cn(
                          'rounded-inner flex items-baseline gap-2 px-2 py-1 tabular-nums',
                          i === s.bestIndex && 'bg-sb-ink/6',
                        )}
                      >
                        <Text
                          as='span'
                          size='xs'
                          className='text-sb-ink/40 w-5 shrink-0'
                          aria-hidden
                        >
                          {i + 1}
                        </Text>
                        <Text
                          as='span'
                          size='md'
                          className={cn('text-sb-ink min-w-0 flex-1', i === s.bestIndex && 'font-semibold')}
                        >
                          {sessionSetText(set, unit, weightMode)}
                        </Text>
                        <Text
                          as='span'
                          size='xs'
                          className='text-sb-ink/55 shrink-0'
                        >
                          {sessionRestText(set)}
                        </Text>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
          </ul>
        )}
      </QueryScreen>
      <LoadMore query={sessions} />
    </div>
  )
}
