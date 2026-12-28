import { useProgressList } from '@sportbot/api/entities/stats'

import { ROUTES } from '@/shared/config/paths'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

import { exerciseStatsLink, statsLink } from './links'
import { type Period, PERIOD_TEXT, periodDays } from './periods'
import { ProgressRow } from './ProgressRow'
import { SectionSkeleton } from './SectionSkeleton'

const TOP = 6

const part = (label: string, count: number) => (count ? `${label}: ${count}` : null)

// Прогресс по упражнениям, которые делались чаще всего за период; остальные — на странице «Все».
// Подходов нет (простой учёт) — вместо списка подсказка, откуда берётся прогресс. userId — статистика друга
export const ProgressListSection = ({ period, userId }: { period: Period; userId?: number }) => {
  // Список целиком, а показываем первые: вывод «сколько растёт и сколько просело» считается по всем упражнениям
  const list = useProgressList({ days: periodDays(period) }, userId)

  if (list.isPending) return <SectionSkeleton shape='rows' />
  if (!list.data) return null

  const active = list.data.filter(e => e.status !== 'idle')
  const summary = [
    part('растёт', active.filter(e => e.delta > 0).length),
    part('просело', active.filter(e => e.delta < 0).length),
    part('без изменений', active.filter(e => !e.delta).length),
    part('пора прибавить вес', active.filter(e => e.raise).length),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <SoftSection
      title='Прогресс'
      aside={PERIOD_TEXT[period]}
      note='Лучший подход за период: больше вес, а при том же весе — больше повторов. Справа — изменение: последняя тренировка против первой.'
    >
      {!list.data.length && (
        <Tile>
          <Text
            size='sm'
            className='text-sb-ink/55'
          >
            Прогресс появится, когда на тренировке будут записаны подходы: вес и повторы.
          </Text>
        </Tile>
      )}
      {summary && (
        <Text
          size='sm'
          className='px-2 font-medium'
        >
          {summary.replace(/^./, c => c.toUpperCase())}.
        </Text>
      )}
      {list.data.length > 0 && (
        <>
          <RowGroup>
            {list.data.slice(0, TOP).map(item => (
              <ProgressRow
                key={item.id}
                item={item}
                to={exerciseStatsLink(item.id, { userId, period })}
              />
            ))}
          </RowGroup>
          <SoftLink
            to={statsLink(ROUTES.STATS_EXERCISES, { userId, period })}
            variant='tonal'
          >
            Все упражнения
          </SoftLink>
        </>
      )}
    </SoftSection>
  )
}
