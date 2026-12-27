import { useState } from 'react'

import { useBodyWeightStats } from '@sportbot/api/entities/stats'
import { formatDate } from '@/shared/lib/format'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { StepChart } from '@/shared/ui/kit/StepChart'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'
import { periodDays, PERIOD_TEXT, PERIODS, type Period } from '@/widgets/stats/periods'

const num = (value: number) => value.toLocaleString('ru-RU', { maximumFractionDigits: 1 })

// График веса тела рядом с его записью: это про тело, а не про тренировки, поэтому в профиле, а не в статистике
export const BodyWeightChart = () => {
  const [period, setPeriod] = useState<Period>('quarter')
  const weights = useBodyWeightStats(periodDays(period))
  const points = weights.data ?? []
  const change = points.length > 1 ? points.at(-1)!.value - points[0]!.value : null

  return (
    <Tile className='flex flex-col gap-3'>
      <SoftTabs
        ariaLabel='Период'
        size='sm'
        options={PERIODS}
        value={period}
        onValueChange={setPeriod}
        stretch
      />
      {change != null && (
        <Text
          size='sm'
          className='px-2 font-medium'
        >
          {`${change > 0 ? '+' : change < 0 ? '−' : '±'}${num(Math.abs(change))} кг ${PERIOD_TEXT[period]}`}
        </Text>
      )}
      {points.length > 1 ? (
        <StepChart
          data={points.map(p => ({ label: formatDate(p.date, 'd MMM'), value: p.value }))}
          unit='кг'
          curve='line'
          className='-mx-2'
        />
      ) : (
        <Text
          size='sm'
          className='text-sb-ink/55'
        >
          Для графика нужно хотя бы две записи веса за период.
        </Text>
      )}
    </Tile>
  )
}
