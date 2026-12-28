import type { WorkoutSummary } from '@sportbot/api/entities/workout'

import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Poster } from '@/shared/ui/kit/Typography'

// Пульс с часов — его читает приложение из Health Connect, веб только показывает
export const SummaryHealth = ({ health }: { health: NonNullable<WorkoutSummary['health']> }) => {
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
                as='span'
                size='sm'
                tone='default'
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
