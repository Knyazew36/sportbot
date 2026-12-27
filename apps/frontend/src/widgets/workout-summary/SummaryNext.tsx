import { nextTimeChanges, useWorkout } from '@sportbot/api/entities/workout'
import { ArrowRightIcon } from 'lucide-react'

import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Poster, Text } from '@/shared/ui/kit/Typography'

// «В следующий раз»: где по сегодняшним подходам и ответам о запасе меняется вес.
// Блок замыкает петлю: человек ответил «мог ещё» — и сразу видит, что из этого вышло.
// Нет изменений веса — блока нет: «тот же вес, повтор сверху» не новость
export const SummaryNext = ({ workoutId }: { workoutId: number }) => {
  const { data: workout } = useWorkout(workoutId)
  const changes = workout ? nextTimeChanges(workout.exercises) : []
  if (!changes.length) return null

  return (
    <SoftSection
      title='В следующий раз'
      aside={changes.length}
      note='Посчитано по сегодняшним подходам и ответам о запасе. На тренировке цель будет на экране упражнения.'
    >
      <RowGroup>
        {changes.map(change => (
          <Row
            key={change.id}
            title={change.name}
          >
            <Text
              size='xs'
              tone={change.kind === 'drop-weight' ? 'muted' : 'primary'}
              className='font-medium first-letter:uppercase'
            >
              {change.action}
            </Text>
            <Poster
              size='xs'
              className='mt-1 flex flex-wrap items-center gap-x-2 normal-case tabular-nums'
            >
              <span className='text-foreground/50'>{change.from}</span>
              <ArrowRightIcon
                className='text-foreground/50 size-3.5'
                strokeWidth={2.5}
                aria-label='станет'
              />
              <span>{change.to}</span>
            </Poster>
          </Row>
        ))}
      </RowGroup>
    </SoftSection>
  )
}
