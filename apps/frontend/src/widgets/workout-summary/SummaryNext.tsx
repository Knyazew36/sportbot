import { nextTimeChanges, useWorkout } from '@sportbot/api/entities/workout'
import { ArrowRightIcon } from 'lucide-react'

import { List, ListRow } from '@/shared/ui/kit/ListRow'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { Eyebrow, Poster, Text } from '@/shared/ui/kit/Typography'

// «В следующий раз»: где по сегодняшним подходам и ответам о запасе меняется вес.
// Блок замыкает петлю: человек ответил «мог ещё» — и сразу видит, что из этого вышло.
// Нет изменений веса — блока нет: «тот же вес, повтор сверху» не новость
export const SummaryNext = ({ workoutId }: { workoutId: number }) => {
  const { data: workout } = useWorkout(workoutId)
  const changes = workout ? nextTimeChanges(workout.exercises) : []
  if (!changes.length) return null

  return (
    <ScreenSection
      title='В следующий раз'
      aside={changes.length}
    >
      <List>
        {changes.map(change => (
          <ListRow
            key={change.id}
            title={change.name}
          >
            <Eyebrow
              as='p'
              tone={change.kind === 'drop-weight' ? 'muted' : 'primary'}
              className='mt-1'
            >
              {change.action}
            </Eyebrow>
            <Poster
              size='xs'
              className='mt-1 flex flex-wrap items-center gap-x-2 tracking-[0.01em] tabular-nums'
            >
              <span className='text-foreground/50'>{change.from}</span>
              <ArrowRightIcon
                className='text-foreground/50 size-3.5'
                strokeWidth={2.5}
                aria-label='станет'
              />
              <span>{change.to}</span>
            </Poster>
          </ListRow>
        ))}
      </List>
      <Text
        size='xs'
        tone='muted'
      >
        Посчитано по сегодняшним подходам и ответам о запасе. На тренировке цель будет на экране упражнения.
      </Text>
    </ScreenSection>
  )
}
