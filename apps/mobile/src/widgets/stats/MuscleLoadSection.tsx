
import { ROUTES } from '@/shared/config/routes'
import { useMuscleLoad } from '@/shared/local/entities/stats'
import { MuscleMap3D } from '@/widgets/muscle-body/MuscleMap3D'

import { statsLink } from './links'
import { SectionSkeleton } from './SectionSkeleton'
import { balanceText, ZONE_HEAT, ZONE_LABEL, zoneOf, zonesText } from './muscle-zones'
import { MuscleLoad } from './MuscleLoad'
import { type Period, PERIOD_TEXT, PERIOD_WEEKS } from './periods'

// Баланс мышц — порт widgets/stats/MuscleLoadSection.tsx: подходов в неделю в среднем за период — одна неделя
// слишком шумная. Сверху вывод словами и карта тела: где не хватает нагрузки, видно без знания названий.
// Тап по мышце — упражнения, где она основная. userId — статистика друга
export const MuscleLoadSection = ({ period, userId }: { period: Period; userId?: number }) => {
  const load = useMuscleLoad(PERIOD_WEEKS[period], userId)

  if (load.isPending) return <SectionSkeleton shape='chart' />
  if (!load.data?.length) return null

  const items = load.data
  const linkOf = (muscleId: number) => statsLink(ROUTES.STATS_EXERCISES, { userId, period, muscle: muscleId })
  const trained = items.some(m => m.sets > 0)

  return (
    <MuscleLoad
      title='Баланс мышц'
      aside='подходов в неделю'
      note={`Среднее ${PERIOD_TEXT[period]}: основная мышца упражнения — 1 подход, вспомогательная — 0,5. Светлая полоса — ориентир для роста мышцы, 10–20 подходов в неделю; новичку хватает и меньше.`}
      summary={balanceText(items) ?? 'Баланс появится после первой тренировки с отмеченными упражнениями.'}
      map={
        trained ? (
          <MuscleMap3D
            items={items.map(m => ({
              code: m.code,
              name: m.name,
              level: ZONE_HEAT[zoneOf(m)],
              value: m.sets.toString().replace('.', ','),
              note: ZONE_LABEL[zoneOf(m)],
            }))}
            legend={Object.values(ZONE_LABEL)}
            label={`Нагрузка по мышцам. ${zonesText(items)}`}
            linkTo={code => {
              const muscle = items.find(m => m.code === code)
              return muscle && linkOf(muscle.muscleId)
            }}
          />
        ) : null
      }
      items={trained ? items : []}
      linkTo={m => linkOf(m.muscleId!)}
    />
  )
}
