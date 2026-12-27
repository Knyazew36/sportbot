import { useState } from 'react'

import type { ProgramComplex } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet'
import { ComplexPlanList } from '@/widgets/program-preview/ComplexPlanList'

// План тренировки; по упражнению — его карточка, не уходя с экрана
export const WorkoutPlan = ({ complex }: { complex: ProgramComplex }) => {
  const [opened, setOpened] = useState<{ id: number; name: string } | null>(null)

  return (
    <>
      <ComplexPlanList
        complex={complex}
        numbered
        onSelect={setOpened}
      />
      <ExerciseSheet
        exercise={opened}
        onOpenChange={open => !open && setOpened(null)}
        action={
          opened && (
            <SoftLink
              to={buildPath(ROUTES.EXERCISE, { exerciseId: opened.id })}
              size='lg'
              className='w-full'
            >
              Подробнее в справочнике
            </SoftLink>
          )
        }
      />
    </>
  )
}
