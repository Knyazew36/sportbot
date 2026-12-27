import { musclesLine, WORKOUT_LEVEL_LABELS, workoutBodyItems, type WorkoutMuscle } from '@sportbot/api/lib/muscle-body'

import { lazy, Suspense } from 'react'

import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { Text } from '@/shared/ui/kit/Typography'

const MuscleMap3D = lazy(() =>
  import('@/widgets/muscle-body/MuscleMap3D').then(
    module => ({ default: module.MuscleMap3D }),
    () => ({ default: () => null }),
  ),
)

// Что нагрузила тренировка: фигура заливается на глазах, ниже — подходы по мышцам словами
export const SummaryMuscles = ({ muscles }: { muscles: WorkoutMuscle[] }) => {
  const items = workoutBodyItems(muscles)
  const line = musclesLine(muscles)

  return (
    <ScreenSection
      title='Мышцы'
      aside='подходов'
    >
      <Suspense fallback={<div className='h-[calc(min(440px,64vh)+2rem)]' />}>
        <MuscleMap3D
          items={items}
          legend={WORKOUT_LEVEL_LABELS}
          label={`Мышцы тренировки, подходов: ${line}`}
          reveal
        />
      </Suspense>
      <Text
        size='sm'
        tone='soft'
      >
        {line}
      </Text>
    </ScreenSection>
  )
}
