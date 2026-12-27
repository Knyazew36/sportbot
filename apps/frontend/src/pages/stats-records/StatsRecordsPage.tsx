import { useSearchParams } from 'react-router'

import { useRecords } from '@sportbot/api/entities/stats'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { exerciseStatsLink, statsHome } from '@/widgets/stats/links'
import { usePeriod } from '@/widgets/stats/periods'
import { RecordRow } from '@/widgets/stats/RecordRow'

// Все личные рекорды, новые сверху: больше вес или столько же, но больше повторов. userId — статистика друга
const StatsRecordsPage = () => {
  const userId = Number(useSearchParams()[0].get('userId')) || undefined
  const [period] = usePeriod()
  const records = useRecords({}, userId)

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={statsHome(userId, period)}
          title='Рекорды'
          subtitle='личные'
        />
      }
      className='gap-5 pt-4 pb-10'
    >
      <QueryScreen
        query={records}
        isEmpty={d => !d.length}
        empty={{
          title: 'Рекордов пока нет',
          description: 'Рекорд — когда лучший подход побил все прежние: больше вес или больше повторов на том же весе.',
        }}
      >
        {d => (
          <RowGroup className='px-gutter'>
            {d.map(r => (
              <RecordRow
                key={`${r.exerciseId}-${r.date}`}
                record={r}
                to={exerciseStatsLink(r.exerciseId, { userId, period })}
              />
            ))}
          </RowGroup>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default StatsRecordsPage
