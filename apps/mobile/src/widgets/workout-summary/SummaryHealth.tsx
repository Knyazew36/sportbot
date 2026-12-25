import type { WorkoutSummary } from '@sportbot/api/entities/workout'

import { useHealthImport } from '@/features/health-connect/use-health-import'
import { List, ListRow } from '@/shared/ui/kit/ListRow'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { Poster } from '@/shared/ui/kit/Typography'

// Пульс и калории с часов. Нет данных — блока нет. Открытие итога заодно дочитывает их из Health Connect
export const SummaryHealth = ({ health }: { health: WorkoutSummary['health'] }) => {
  useHealthImport()
  if (!health) return null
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
