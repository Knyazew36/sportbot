import type { WorkoutSummary } from '@sportbot/api/entities/workout'

import { useHealthImport } from '@/features/health-connect/use-health-import'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Poster } from '@/shared/ui/kit/Typography'

// Пульс с часов. Нет данных — блока нет. Открытие итога заодно дочитывает его из Health Connect
export const SummaryHealth = ({ health }: { health: WorkoutSummary['health'] }) => {
  useHealthImport()
  if (!health) return null
  const rows = [
    { title: 'Средний пульс', value: health.heartRateAvg, unit: 'уд/мин' },
    { title: 'Максимальный пульс', value: health.heartRateMax, unit: 'уд/мин' },
  ].filter(r => r.value !== null)
  // В старых записях могли сохраниться только калории — пустой блок не показываем
  if (!rows.length) return null

  return (
    <SoftSection title='С часов'>
      <RowGroup>
        {rows.map(r => (
          <Row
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
      </RowGroup>
    </SoftSection>
  )
}
