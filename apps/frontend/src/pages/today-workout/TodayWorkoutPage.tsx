import { useParams } from 'react-router'

import { useActiveProgram } from '@sportbot/api/entities/program'
import { ROUTES } from '@/shared/config/paths'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { TopBar } from '@/shared/ui/kit/ScreenHeader'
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
              <TopBar
                back={ROUTES.TODAY}
                title={complex?.name ?? 'Тренировка'}
              />
            }
            className='px-gutter'
          >
            {!complex && <Text tone='muted'>Тренировки нет в активной программе.</Text>}
            {complex && complex.exercises.length === 0 && !complex.cardioName && (
              <Text tone='muted'>В тренировке пока нет упражнений.</Text>
            )}
            {complex && <WorkoutPlan complex={complex} />}
          </Screen>
        )
      }}
    </QueryScreen>
  )
}

export default TodayWorkoutPage
