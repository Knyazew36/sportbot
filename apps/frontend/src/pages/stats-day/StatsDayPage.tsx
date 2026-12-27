import { pluralize } from '@front-cmdt/utils/pluralize'
import { useParams } from 'react-router'

import { useStatsDay } from '@sportbot/api/entities/stats'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

// Разводящая дня: в один день было несколько тренировок — выбираем, какую открыть.
// С одной тренировкой календарь ведёт сразу на неё, сюда не попадает
const StatsDayPage = () => {
  const date = useParams().date!
  const month = date.slice(0, 7)
  const day = useStatsDay(date)

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={`${ROUTES.STATS}?tab=attendance&month=${month}`}
          title={formatDate(date, 'd MMMM')}
          subtitle={formatDate(date, 'EEEE')}
        />
      }
      className='gap-6 pt-4 pb-10'
    >
      <QueryScreen
        query={day}
        isEmpty={d => !d.workouts.length}
        empty={{ title: 'Тренировок нет', description: 'В этот день тренировок не было.' }}
      >
        {d => (
          <SoftSection
            title='Тренировки'
            aside={d.workouts.length}
          >
            <RowGroup>
              {d.workouts.map(w => (
                <Row
                  key={w.id}
                  to={`${buildPath(ROUTES.STATS_WORKOUT, { workoutId: w.id })}?day=${date}`}
                  title={w.complexName}
                  // Время начала — иначе одноимённые тренировки одного дня не отличить
                  meta={[formatDate(w.startedAt, 'HH:mm'), pluralize(w.exercises.length, EXERCISE_FORMS), w.unplanned && 'внеплановая']
                    .filter(Boolean)
                    .join(', ')}
                />
              ))}
            </RowGroup>
          </SoftSection>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default StatsDayPage
