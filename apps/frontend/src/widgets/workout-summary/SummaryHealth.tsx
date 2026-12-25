import type { WorkoutSummary } from '@sportbot/api/entities/workout'

import { List, ListRow } from '@/shared/ui/kit/ListRow'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { Poster } from '@/shared/ui/kit/Typography'

// Пульс и калории с часов — их читает приложение из Health Connect, веб только показывает
export const SummaryHealth = ({ health }: { health: NonNullable<WorkoutSummary['health']> }) => {
  const rows = [
    { title: 'Средний пульс', value: health.heartRateAvg, unit: 'уд/мин' },
    { title: 'Максимальный пульс', value: health.heartRateMax, unit: 'уд/мин' },
    { title: 'Калории', value: health.calories, unit: 'ккал' },
  ].filter(r => r.value !== null)

  return (
    <ScreenSection title='С часов'>
      <List>
        {rows.map(r => (
          <ListRow
            key={r.title}
            title={r.title}
            meta={r.unit}
            trail={
              <Poster
                as='span'
                size='sm'
                numeric
              >
                {r.value}
              </Poster>
            }
          />
        ))}
      </List>
    </ScreenSection>
  )
}
