import { ArrowDownRightIcon, ArrowRightIcon, ArrowUpRightIcon, ChevronRightIcon } from 'lucide-react'

import type { StatsE1rmSetResponseDto } from '@sportbot/api/generated/model'
import { cn } from '@/shared/lib/utils'
import { Tile } from '@/shared/ui/kit/Tile'
import { Poster, Text, Unit } from '@/shared/ui/kit/Typography'

import { kg, ROUGH_REPS } from './E1rmSheet'

type E1rmCardProps = {
  e1rm: StatsE1rmSetResponseDto
  /** «лучший за 3 месяца» или «по последней тренировке» */
  label: string
  /** Изменение оценки за период, кг; null — точек меньше двух, направления нет */
  trend: number | null
  /** «за 3 месяца» */
  periodText: string
  onOpen: () => void
}

/** Меньше полкило — шум округления, а не движение */
const FLAT_KG = 0.5

// Куда идёт оценка: вверх — синим, вниз — красным, на месте — серым. Сразу на плитке, без открытия шторки
const Trend = ({ trend, periodText }: { trend: number; periodText: string }) => {
  const dir = trend >= FLAT_KG ? 'up' : trend <= -FLAT_KG ? 'down' : 'flat'
  const Icon = dir === 'up' ? ArrowUpRightIcon : dir === 'down' ? ArrowDownRightIcon : ArrowRightIcon
  return (
    <span
      className={cn(
        'flex shrink-0 flex-col items-end gap-0.5',
        dir === 'up' ? 'text-sb-blue' : dir === 'down' ? 'text-sb-danger' : 'text-sb-ink/55',
      )}
    >
      <span className='flex items-center gap-0.5'>
        <Icon
          className='size-5'
          strokeWidth={2.5}
          aria-hidden
        />
        <Poster
          as='span'
          size='sm'
          numeric
        >
          {dir === 'flat' ? '0' : `${trend > 0 ? '+' : '−'}${kg(Math.abs(trend))}`}
        </Poster>
      </span>
      <Text
        as='span'
        size='2xs'
      >
        {dir === 'flat' ? 'на месте' : 'кг'} {periodText}
      </Text>
    </span>
  )
}

// Расчётный 1ПМ — не замер, а оценка: знак «≈» и переход к объяснению, как он считается
export const E1rmCard = ({ e1rm, label, trend, periodText, onOpen }: E1rmCardProps) => (
  <Tile
    onClick={onOpen}
    className='flex w-full flex-col gap-2'
  >
    <Text
      as='span'
      size='sm'
      className='text-sb-ink/55 block'
    >
      Расчётный максимальный вес на раз
    </Text>
    <span className='flex items-end justify-between gap-3'>
      <Poster
        as='span'
        size='2xl'
        numeric
        fit
        className='min-w-0 py-1'
      >
        ≈{kg(e1rm.value)}
        <Unit>кг</Unit>
      </Poster>
      {trend != null && (
        <Trend
          trend={trend}
          periodText={periodText}
        />
      )}
    </span>
    <Text
      as='span'
      size='xs'
      className='text-sb-ink/55 block'
    >
      {label}, из {kg(e1rm.weight)} кг × {e1rm.reps}
      {e1rm.reps > ROUGH_REPS && ', грубо'}
    </Text>
    <Text
      as='span'
      size='xs'
      className='text-sb-ink flex items-center font-semibold'
    >
      как считается
      <ChevronRightIcon
        className='size-4'
        aria-hidden
      />
    </Text>
  </Tile>
)
