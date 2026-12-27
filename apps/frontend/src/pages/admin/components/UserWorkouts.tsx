import { pluralize } from '@front-cmdt/utils/pluralize'

import type { AdminUserDetail } from '@sportbot/api/entities/admin'
import { formatDate } from '@/shared/lib/format'
import { SET_FORMS } from '@/shared/lib/plural-forms'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

type Workout = AdminUserDetail['recentWorkouts'][number]

const STATUS: Record<Workout['status'], string> = {
  IN_PROGRESS: 'идёт',
  FINISHED: 'завершена',
  AUTO_CLOSED: 'закрыл бот',
}

const details = (w: Workout) =>
  [
    STATUS[w.status],
    w.mode === 'DETAILED' ? pluralize(w.sets, SET_FORMS) : 'без подходов',
    w.unplanned && 'вне плана',
  ]
    .filter(Boolean)
    .join(', ')

// Последние тренировки: что делал и доводит ли до конца
export const UserWorkouts = ({ workouts }: { workouts: Workout[] }) =>
  workouts.length ? (
    <RowGroup>
      {workouts.map(w => (
        <Row
          key={w.id}
          title={w.complexName}
          meta={details(w)}
          trail={formatDate(w.date, 'd MMM')}
        />
      ))}
    </RowGroup>
  ) : (
    <Tile>
      <Text
        size='sm'
        className='text-sb-ink/55'
      >
        Тренировок ещё не было.
      </Text>
    </Tile>
  )
