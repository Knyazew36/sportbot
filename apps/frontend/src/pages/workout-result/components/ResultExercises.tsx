import { CheckIcon, MinusIcon } from 'lucide-react'

import { lastText, type SharedWorkout } from '@sportbot/api/entities/workout'
import { ExerciseClusters } from '@/shared/ui/kit/ExerciseClusters'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

// Журнал: подходы по каждому упражнению
export const ResultExercises = ({ workout }: { workout: SharedWorkout }) => (
  <SoftSection title='Журнал'>
    <RowGroup>
      <ExerciseClusters items={workout.exercises}>
        {(e, index) => (
          <Row
            key={index}
            icon={e.done ? CheckIcon : MinusIcon}
            title={e.name}
            meta={
              <span className='tabular-nums'>
                {lastText({ date: workout.date, sets: e.sets }, e.measure, e.weightMode) ??
                  (e.done ? 'без записи подходов' : 'пропущено')}
              </span>
            }
          />
        )}
      </ExerciseClusters>
    </RowGroup>
  </SoftSection>
)
