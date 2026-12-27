import { useParams } from 'react-router'

import { useActiveProgram } from '@sportbot/api/entities/program'
import { ROUTES } from '@/shared/config/paths'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { Text } from '@/shared/ui/kit/Typography'

import { WorkoutPlan } from './components/WorkoutPlan'

// Список упражнений ближайшей тренировки, без старта
const TodayWorkoutPage = () => {
  const complexId = Number(useParams().complexId)
  const program = useActiveProgram()

  return (
    <QueryScreen query={program}>
      {data => {
        const complex = data.complexes.find(c => c.id === complexId)
        return (
          <Screen
            header={
              <SoftTopBar
                backTo={ROUTES.TODAY}
                title={complex?.name ?? 'Тренировка'}
                sticky
              />
            }
            className='px-gutter gap-4 pt-4'
          >
            {!complex && <Text className='text-sb-ink/55 px-2'>Тренировки нет в активной программе.</Text>}
            {complex && complex.exercises.length === 0 && !complex.cardioName && (
              <Text className='text-sb-ink/55 px-2'>В тренировке пока нет упражнений.</Text>
            )}
            {complex && (complex.exercises.length > 0 || complex.cardioName) && <WorkoutPlan complex={complex} />}
          </Screen>
        )
      }}
    </QueryScreen>
  )
}

export default TodayWorkoutPage
