import { ROUTES } from '@/shared/config/routes'
import { useRecords } from '@/shared/local/entities/stats'
import { ButtonLink } from '@/shared/ui/kit/ButtonLink'
import { List } from '@/shared/ui/kit/ListRow'

import { exerciseStatsLink, statsLink } from './links'
import { type Period, PERIOD_TEXT, periodDays } from './periods'
import { RecordRow } from './RecordRow'
import { StatsSection } from './StatsSection'

const LAST = 5

// Последние личные рекорды за период — порт widgets/stats/RecordsSection.tsx; рекордов нет — блока нет.
// userId — статистика друга
export const RecordsSection = ({ period, userId }: { period: Period; userId?: number }) => {
  const records = useRecords({ limit: LAST, days: periodDays(period) }, userId)

  if (!records.data?.length) return null

  return (
    <StatsSection
      title='Рекорды'
      aside={PERIOD_TEXT[period]}
      note='Тренировки, где лучший подход побил все прежние. Справа — на сколько.'
    >
      <List>
        {records.data.map(r => (
          <RecordRow
            key={`${r.exerciseId}-${r.date}`}
            record={r}
            to={exerciseStatsLink(r.exerciseId, { userId, period })}
          />
        ))}
      </List>
      <ButtonLink
        href={statsLink(ROUTES.STATS_RECORDS, { userId, period })}
        variant='outline'
        block
      >
        Все рекорды
      </ButtonLink>
    </StatsSection>
  )
}
