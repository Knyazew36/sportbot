import { musclesLine, WORKOUT_LEVEL_LABELS, workoutBodyItems, type WorkoutMuscle } from '@sportbot/api/lib/muscle-body'

import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { Text } from '@/shared/ui/kit/Typography'
import { MuscleMap3D } from '@/widgets/muscle-body/MuscleMap3D'

// Что нагрузила тренировка: фигура заливается на глазах, ниже — подходы по мышцам словами
export const SummaryMuscles = ({ muscles }: { muscles: WorkoutMuscle[] }) => {
  const line = musclesLine(muscles)

  return (
    <ScreenSection
      title='Мышцы'
      aside='подходов'
    >
      <MuscleMap3D
        items={workoutBodyItems(muscles)}
        legend={WORKOUT_LEVEL_LABELS}
        label={`Мышцы тренировки, подходов: ${line}`}
        reveal
      />
      <Text
        size='sm'
        tone='soft'
      >
        {line}
      </Text>
    </ScreenSection>
  )
}
