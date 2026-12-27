import { doneOrder, lastText, useWorkout } from '@sportbot/api/entities/workout'
import { CheckIcon, MinusIcon } from 'lucide-react'

import { ExerciseClusters } from '@/shared/ui/kit/ExerciseClusters'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Text } from '@/shared/ui/kit/Typography'

// Журнал: что сделано по каждому упражнению — в итоге тренировки и на её странице из календаря
export const WorkoutProtocol = ({ workoutId }: { workoutId: number }) => {
  const workout = useWorkout(workoutId)
  return (
    <SoftSection title='Журнал'>
      <QueryScreen
        query={workout}
        className=''
        rows={3}
      >
        {w => {
          const order = doneOrder(w.exercises)
          return (
            <>
              {order.reordered && (
                <Text
                  size='xs'
                  className='text-sb-ink/55 px-2'
                >
                  По порядку выполнения — он отличался от плана
                </Text>
              )}
              <RowGroup>
                <ExerciseClusters items={order.items}>
                  {e => (
                    <Row
                      key={e.id}
                      icon={e.done ? CheckIcon : MinusIcon}
                      title={e.name}
                      meta={
                        <span className='tabular-nums'>
                          {lastText({ date: w.date, sets: e.sets }, e.measure, e.weightMode) ??
                            (e.done ? 'без записи подходов' : 'не делал')}
                        </span>
                      }
                    />
                  )}
                </ExerciseClusters>
              </RowGroup>
            </>
          )
        }}
      </QueryScreen>
    </SoftSection>
  )
}
