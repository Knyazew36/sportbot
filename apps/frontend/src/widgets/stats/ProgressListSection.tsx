import { useProgressList } from '@sportbot/api/entities/stats'

import { ROUTES } from '@/shared/config/paths'
import { ButtonLink } from '@/shared/ui/kit/ButtonLink'
import { List } from '@/shared/ui/kit/ListRow'
import { Text } from '@/shared/ui/kit/Typography'

import { exerciseStatsLink, statsLink } from './links'
import { type Period, PERIOD_TEXT, periodDays } from './periods'
import { ProgressRow } from './ProgressRow'
import { StatsSection } from './StatsSection'

const TOP = 6

const part = (label: string, count: number) => (count ? `${label}: ${count}` : null)

// Прогресс по упражнениям, которые делались чаще всего за период; остальные — на странице «Все».
// Подходов нет (простой учёт) — вместо списка подсказка, откуда берётся прогресс. userId — статистика друга
export const ProgressListSection = ({ period, userId }: { period: Period; userId?: number }) => {
  // Список целиком, а показываем первые: вывод «сколько растёт и сколько просело» считается по всем упражнениям
  const list = useProgressList({ days: periodDays(period) }, userId)

  if (!list.data) return null

  const active = list.data.filter(e => e.status !== 'idle')
  const summary = [
    part('растёт', active.filter(e => e.delta > 0).length),
    part('просело', active.filter(e => e.delta < 0).length),
    part('без изменений', active.filter(e => !e.delta).length),
    part('пора прибавить вес', active.filter(e => e.raise).length),
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <StatsSection
      title='Прогресс'
      aside={PERIOD_TEXT[period]}
      note='Лучший подход за период: больше вес, а при том же весе — больше повторов. Справа — изменение: последняя тренировка против первой.'
    >
      {!list.data.length && (
        <Text
          size='sm'
          tone='muted'
        >
          Прогресс появится, когда на тренировке будут записаны подходы: вес и повторы.
        </Text>
      )}
      {summary && <Text size='sm'>{summary.replace(/^./, c => c.toUpperCase())}.</Text>}
      <List>
        {list.data.slice(0, TOP).map(item => (
          <ProgressRow
            key={item.id}
            item={item}
            to={exerciseStatsLink(item.id, { userId, period })}
          />
        ))}
      </List>
      {list.data.length > 0 && (
        <ButtonLink
          to={statsLink(ROUTES.STATS_EXERCISES, { userId, period })}
          variant='outline'
          className='w-full'
        >
          Все упражнения
        </ButtonLink>
      )}
    </StatsSection>
  )
}
