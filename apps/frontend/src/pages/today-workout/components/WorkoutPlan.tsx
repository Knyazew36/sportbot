import { useState } from 'react'

import type { ProgramComplex } from '@sportbot/api/entities/program'
import { PlanExerciseSheet } from '@/widgets/exercise-sheet/PlanExerciseSheet'
import { ComplexPlanList } from '@/widgets/program-preview/ComplexPlanList'

// План тренировки; по упражнению — его карточка, не уходя с экрана
export const WorkoutPlan = ({ complex }: { complex: ProgramComplex }) => {
  const [openedId, setOpenedId] = useState<number | null>(null)

  return (
    <>
      <ComplexPlanList
        complex={complex}
        numbered
        onSelect={e => setOpenedId(e.itemId)}
      />
      <PlanExerciseSheet
        exercises={complex.exercises}
        openedId={openedId}
        onOpenedChange={setOpenedId}
      />
    </>
  )
}
