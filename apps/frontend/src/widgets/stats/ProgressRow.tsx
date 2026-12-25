import { pluralize } from '@front-cmdt/utils/pluralize'
import { deltaText, setText, type StatsProgressItem } from '@sportbot/api/entities/stats'
import { Link } from 'react-router'

import { ListRow } from '@/shared/ui/kit/ListRow'
import { Sparkline } from '@/shared/ui/kit/Sparkline'
import { Poster } from '@/shared/ui/kit/Typography'

const WEEK_MS = 7 * 86_400_000

/** Что с упражнением за период: «стоит», «не делали N нед.» или сколько было тренировок */
const statusText = (item: StatsProgressItem) => {
  // Подсказка к действию важнее счётчика: взят верх диапазона повторов — можно прибавлять
  if (item.raise) return 'пора прибавить вес'
  if (item.status === 'stalled') return 'стоит 3 недели'
  if (item.status === 'idle') {
    const weeks = Math.max(1, Math.floor((Date.now() - new Date(item.lastDate).getTime()) / WEEK_MS))
    return `не делали ${pluralize(weeks, ['неделю', 'недели', 'недель'])}`
  }
  return pluralize(item.sessions, ['тренировка', 'тренировки', 'тренировок'])
}

type ProgressRowProps = { item: StatsProgressItem; to: string }

// Упражнение в списке прогресса: лучший подход, статус, мини-график и изменение за период. Строка нажимается целиком
export const ProgressRow = ({ item, to }: ProgressRowProps) => {
  const delta = deltaText(item.delta, item.deltaUnit)

  return (
    <ListRow
      className='relative'
      title={
        <Link
          to={to}
          className='underline-offset-4 after:absolute after:inset-0 hover:underline'
        >
          {item.name}
        </Link>
      }
      meta={`${setText(item.periodBest ?? item.best, item.unit, item.weightMode)} · ${statusText(item)}`}
      trail={
        <div className='flex items-center gap-3'>
          <Sparkline
            values={item.spark}
            relative
            className='text-primary'
          />
          <Poster
            as='span'
            size='sm'
            tone={item.delta > 0 ? 'primary' : delta ? 'inherit' : 'faint'}
            numeric
          >
            {delta ?? '—'}
          </Poster>
        </div>
      }
    />
  )
}
