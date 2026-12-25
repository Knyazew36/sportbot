import { musclesLine, WORKOUT_LEVEL_LABELS, workoutBodyItems, type WorkoutMuscle } from '@sportbot/api/lib/muscle-body'

import { lazy, type ReactNode, Suspense } from 'react'

import { BodyMap } from '@/shared/ui/kit/BodyMap'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { Text } from '@/shared/ui/kit/Typography'

const MuscleMap3D = lazy(() =>
  import('@/widgets/muscle-body/MuscleMap3D').then(
    module => ({ default: module.MuscleMap3D }),
    () => ({ default: ({ fallback }: { fallback: ReactNode }) => fallback }),
  ),
)

// Что нагрузила тренировка: фигура заливается на глазах, ниже — подходы по мышцам словами
export const SummaryMuscles = ({ muscles }: { muscles: WorkoutMuscle[] }) => {
  const items = workoutBodyItems(muscles)
  const line = musclesLine(muscles)
  const heat = Object.fromEntries(items.flatMap(i => (i.level ? [[i.code, i.level] as const] : [])))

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
          fallback={
            <div className='mx-auto grid w-full max-w-[320px] grid-cols-2 gap-4'>
              {(['front', 'back'] as const).map(side => (
                <BodyMap
                  key={side}
                  side={side}
                  heat={heat}
                />
              ))}
            </div>
          }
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
