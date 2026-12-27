import { musclesLine, WORKOUT_LEVEL_LABELS, workoutBodyItems, type WorkoutMuscle } from '@sportbot/api/lib/muscle-body'

import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'
import { MuscleMap3D } from '@/widgets/muscle-body/MuscleMap3D'

// Что нагрузила тренировка: фигура заливается на глазах, ниже — подходы по мышцам словами
export const SummaryMuscles = ({ muscles }: { muscles: WorkoutMuscle[] }) => {
  const line = musclesLine(muscles)

  return (
    <SoftSection
      title='Мышцы'
      aside='подходов'
    >
      <Tile className='gap-3'>
      <MuscleMap3D
        items={workoutBodyItems(muscles)}
        legend={WORKOUT_LEVEL_LABELS}
        label={`Мышцы тренировки, подходов: ${line}`}
        reveal
      />
      <Text
        size='sm'
        className='text-sb-ink/55'
      >
        {line}
      </Text>
      </Tile>
    </SoftSection>
  )
}
