import { useMuscleLoad } from '@sportbot/api/entities/stats'
import { useNavigate } from 'react-router'

import { lazy, type ReactNode, Suspense } from 'react'

import { ROUTES } from '@/shared/config/paths'

import { statsLink } from './links'
import { balanceText, loadDescription, ZONE_HEAT, ZONE_LABEL, zoneOf } from './muscle-zones'
import { MuscleBodyMap } from './MuscleBodyMap'
import { MuscleLoad } from './MuscleLoad'
import { type Period, PERIOD_TEXT, PERIOD_WEEKS } from './periods'

// three.js и фигура грузятся только там, где открыт баланс мышц. Чанк не скачался — плоская карта
const MuscleMap3D = lazy(() =>
  import('@/widgets/muscle-body/MuscleMap3D').then(
    module => ({ default: module.MuscleMap3D }),
    () => ({ default: ({ fallback }: { fallback: ReactNode }) => fallback }),
  ),
)

// Баланс мышц: подходов в неделю в среднем за период — одна неделя слишком шумная. Сверху вывод словами и карта тела:
// где не хватает нагрузки, видно без знания названий. Тап по мышце — она крупнее и ссылка на упражнения, где она основная. userId — статистика друга
export const MuscleLoadSection = ({ period, userId }: { period: Period; userId?: number }) => {
  const load = useMuscleLoad(PERIOD_WEEKS[period], userId)
  const navigate = useNavigate()

  if (!load.data?.length) return null

  const items = load.data
  const linkOf = (muscleId: number) => statsLink(ROUTES.STATS_EXERCISES, { userId, period, muscle: muscleId })
  const trained = items.some(m => m.sets > 0)
  const linkByCode = (code: string) => {
    const muscle = items.find(m => m.code === code)
    return muscle && linkOf(muscle.muscleId)
  }
  const pick = (code: string) => {
    const link = linkByCode(code)
    if (link) navigate(link)
  }

  return (
    <MuscleLoad
      title='Баланс мышц'
      aside='подходов в неделю'
      note={`Среднее ${PERIOD_TEXT[period]}: основная мышца упражнения — 1 подход, вспомогательная — 0,5. Светлая полоса — ориентир для роста мышцы, 10–20 подходов в неделю; новичку хватает и меньше.`}
      summary={balanceText(items) ?? 'Баланс появится после первой тренировки с отмеченными упражнениями.'}
      map={
        trained && (
          // Высота заглушки — как у фигуры с легендой: список под ней не прыгает
          <Suspense fallback={<div className='h-[calc(min(440px,64vh)+2rem)]' />}>
            <MuscleMap3D
              items={items.map(item => ({
                code: item.code,
                name: item.name,
                level: ZONE_HEAT[zoneOf(item)] ?? 0,
                value: item.sets.toString().replace('.', ','),
                note: ZONE_LABEL[zoneOf(item)],
              }))}
              legend={Object.values(ZONE_LABEL)}
              label={`Нагрузка по мышцам${loadDescription(items)}`}
              linkTo={linkByCode}
              fallback={
                <MuscleBodyMap
                  items={items}
                  onPick={pick}
                />
              }
            />
          </Suspense>
        )
      }
      items={trained ? items : []}
      linkTo={m => linkOf(m.muscleId!)}
    />
  )
}
