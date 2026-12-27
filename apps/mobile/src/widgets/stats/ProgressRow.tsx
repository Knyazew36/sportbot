import { pluralize } from '@front-cmdt/utils/pluralize'
import { deltaText, setText, type StatsProgressItem } from '@sportbot/api/entities/stats'
import type { Href } from 'expo-router'

import { cn } from '@/shared/lib/utils'
import { Row } from '@/shared/ui/kit/RowGroup'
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

type ProgressRowProps = { item: StatsProgressItem; to: Href }

// Упражнение в списке прогресса — порт widgets/stats/ProgressRow.tsx: лучший подход, статус, мини-график
// и изменение за период (со знаком). Строка нажимается целиком
export const ProgressRow = ({ item, to }: ProgressRowProps) => {
  const delta = deltaText(item.delta, item.deltaUnit)

  return (
    <Row
      title={item.name}
      to={to}
      meta={`${setText(item.periodBest ?? item.best, item.unit, item.weightMode)}, ${statusText(item)}`}
      trail={
        <>
          <Sparkline
            values={item.spark}
            relative
            className='text-sb-blue w-12'
          />
          <Poster
            size='xs'
            numeric
            numberOfLines={1}
            className={cn(
              'min-w-12 text-right normal-case',
              item.delta > 0 ? 'text-sb-blue' : delta ? 'text-sb-ink' : 'text-sb-ink/35',
            )}
          >
            {delta ?? '—'}
          </Poster>
        </>
      }
    />
  )
}
