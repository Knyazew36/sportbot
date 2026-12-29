import { useRecords } from '@sportbot/api/entities/stats'

import { ROUTES } from '@/shared/config/paths'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

import { exerciseStatsLink, statsLink } from './links'
import { type Period, PERIOD_TEXT, periodDays, RECORDS_LAST } from './periods'
import { RecordRow } from './RecordRow'

// Последние личные рекорды за период; рекордов нет — блока нет. userId — статистика друга
export const RecordsSection = ({ period, userId }: { period: Period; userId?: number }) => {
  const records = useRecords({ limit: RECORDS_LAST, days: periodDays(period) }, userId)

  if (!records.data?.length) return null

  return (
    <SoftSection
      title='Рекорды'
      aside={PERIOD_TEXT[period]}
      note='Тренировки, где лучший подход побил все прежние. Справа — на сколько.'
    >
      <RowGroup>
        {records.data.map(r => (
          <RecordRow
            key={`${r.exerciseId}-${r.date}`}
            record={r}
            to={exerciseStatsLink(r.exerciseId, { userId, period })}
          />
        ))}
      </RowGroup>
      <SoftLink
        to={statsLink(ROUTES.STATS_RECORDS, { userId, period })}
        variant='tonal'
      >
        Все рекорды
      </SoftLink>
    </SoftSection>
  )
}
