import { useSearchParams } from 'react-router'

import { useState } from 'react'

import { useMuscleLoad, useProgressList } from '@sportbot/api/entities/stats'
import { useDebouncedValue } from '@/shared/lib/hooks/use-debounced-value'
import { Chip, ChipRow } from '@/shared/ui/kit/Chip'
import { CHIP_ALL } from '@/shared/ui/kit/ChipFilter'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { Screen } from '@/shared/ui/kit/Screen'
import { SearchField } from '@/shared/ui/kit/SearchField'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { exerciseStatsLink, statsHome } from '@/widgets/stats/links'
import { PeriodBar } from '@/widgets/stats/PeriodBar'
import { periodDays, usePeriod } from '@/widgets/stats/periods'
import { ProgressRow } from '@/widgets/stats/ProgressRow'

import { type Status, STATUSES } from './statuses'

// Прогресс по всем упражнениям: поиск, «растут / стоят», фильтр мышцы из баланса (?muscle=). userId — статистика друга
const StatsExercisesPage = () => {
  const [params, setParams] = useSearchParams()
  const userId = Number(params.get('userId')) || undefined
  const muscleId = Number(params.get('muscle')) || undefined
  const [period] = usePeriod()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<Status>(CHIP_ALL)
  const query = useDebouncedValue(search.trim())
  // Названия мышц — из того же запроса, что и баланс на странице статистики: обычно он уже в кэше
  const muscles = useMuscleLoad(4, userId)
  const list = useProgressList(
    {
      days: periodDays(period),
      filter_muscle: muscleId,
      filter_status: status === CHIP_ALL ? undefined : status,
      search: query || undefined,
    },
    userId,
  )

  const setMuscle = (value: string) =>
    setParams(
      prev => {
        if (value === CHIP_ALL) prev.delete('muscle')
        else prev.set('muscle', value)
        return prev
      },
      { replace: true },
    )

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={statsHome(userId, period, muscleId ? 'muscles' : undefined)}
          title='Упражнения'
          subtitle='прогресс за период'
        />
      }
      className='gap-3 pt-4 pb-10'
    >
      <PeriodBar />
      <div className='px-gutter flex flex-col gap-3'>
        <SearchField
          value={search}
          onValueChange={setSearch}
        />
        <SoftTabs<Status>
          ariaLabel='Динамика'
          options={STATUSES}
          value={status}
          onValueChange={setStatus}
          size='sm'
          stretch
        />
      </div>
      {!!muscles.data?.length && (
        <ChipRow className='px-gutter scroll-px-gutter shrink-0'>
          {[{ muscleId: undefined, name: 'Все' }, ...muscles.data].map(m => (
            <Chip
              key={m.muscleId ?? CHIP_ALL}
              selected={m.muscleId === muscleId}
              onClick={() => setMuscle(m.muscleId && m.muscleId !== muscleId ? String(m.muscleId) : CHIP_ALL)}
            >
              {m.name}
            </Chip>
          ))}
        </ChipRow>
      )}
      <QueryScreen
        query={list}
        isEmpty={d => !d.length}
        empty={{
          title: 'Ничего не нашлось',
          description: 'Прогресс появится, когда на тренировке будут записаны подходы.',
        }}
      >
        {d => (
          <RowGroup className='px-gutter'>
            {d.map(item => (
              <ProgressRow
                key={item.id}
                item={item}
                to={exerciseStatsLink(item.id, { userId, period })}
              />
            ))}
          </RowGroup>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default StatsExercisesPage
