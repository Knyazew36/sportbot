import { useStatsSummary } from '@sportbot/api/entities/stats'

import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { StatTiles } from '@/shared/ui/kit/StatTiles'

import { SectionSkeleton } from './SectionSkeleton'

// Серия и её рекорд (frontend-tz, 12.1): от периода не зависят, поэтому стоят над переключателем.
// Посещаемость за период — отдельным блоком ниже. userId — статистика друга
export const StatsSummarySection = ({ userId }: { userId?: number }) => {
  const summary = useStatsSummary(userId)

  return (
    <QueryScreen
      query={summary}
      loading={<SectionSkeleton shape='tiles' />}
    >
      {s => (
        <SoftSection
          title='Серия'
          aside={`эта неделя: ${s.week.done} из ${s.week.planned}`}
          note='Тренировки по расписанию подряд, без пропусков. Пауза серию не обнуляет. Рекорд — самая длинная серия.'
        >
          {/* Число без единицы не читается: серия — в тренировках, а не в днях */}
          <StatTiles
            items={[
              { value: s.currentStreak, label: 'тренировок подряд сейчас' },
              { value: s.bestStreak, label: 'рекорд серии' },
            ]}
          />
        </SoftSection>
      )}
    </QueryScreen>
  )
}
