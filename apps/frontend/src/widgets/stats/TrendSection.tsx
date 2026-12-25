import type { ReactNode } from 'react'

import { BarTrend, type TrendBar } from '@/shared/ui/kit/BarTrend'
import { Eyebrow, Poster, Text, Unit } from '@/shared/ui/kit/Typography'

import { StatsSection } from './StatsSection'

type TrendSectionProps = {
  title: string
  aside?: string
  /** Что показывает график */
  note: string
  unit: string
  /** Крупное число над графиком — итог периода */
  headline?: ReactNode
  /** Подпись под крупным числом: что именно за число */
  caption?: ReactNode
  /** Вывод одной фразой: среднее и сравнение с прошлым периодом. График — его доказательство */
  conclusion?: ReactNode
  data: TrendBar[]
  /** Какой столбец выбран, пока не нажали: последний завершённый интервал */
  initial?: number
  /** Единица столбца, если она не та, что у итога: у посещаемости итог в %, столбцы — в тренировках */
  barUnit?: string
  format?: (value: number) => string
  average?: number
  /** Подсказка над графиком: нажимается неделя или месяц */
  hint?: string
  empty: string
}

// Итог периода и ряд по неделям: тоннаж, посещаемость (frontend-tz, 12.2)
export const TrendSection = ({
  title,
  aside,
  note,
  unit,
  headline,
  caption,
  conclusion,
  data,
  initial,
  barUnit = unit,
  format,
  average,
  hint,
  empty,
}: TrendSectionProps) => (
  <StatsSection
    title={title}
    aside={aside}
    note={note}
  >
    <div>
      <Poster
        size='3xl'
        numeric
      >
        {headline ?? '—'}
        <Unit>{unit}</Unit>
      </Poster>
      {caption && (
        <Eyebrow
          as='p'
          className='mt-3'
        >
          {caption}
        </Eyebrow>
      )}
      {conclusion && (
        <Text
          size='sm'
          className='mt-2'
        >
          {conclusion}
        </Text>
      )}
    </div>
    {data.length > 1 ? (
      <BarTrend
        data={data}
        initial={initial}
        unit={barUnit}
        format={format}
        average={average}
        hint={hint}
        label={`${title}: ${note}`}
      />
    ) : (
      <Text
        size='sm'
        tone='muted'
      >
        {empty}
      </Text>
    )}
  </StatsSection>
)
