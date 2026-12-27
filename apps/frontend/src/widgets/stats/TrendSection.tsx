import type { ReactNode } from 'react'

import { BarTrend, type TrendBar } from '@/shared/ui/kit/BarTrend'
import { BigStat } from '@/shared/ui/kit/BigStat'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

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
  <SoftSection
    title={title}
    aside={aside}
    note={note}
  >
    <Tile className='flex flex-col gap-5'>
      <BigStat
        value={headline ?? '—'}
        unit={unit}
        caption={caption}
      >
        {conclusion}
      </BigStat>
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
          className='text-sb-ink/55'
        >
          {empty}
        </Text>
      )}
    </Tile>
  </SoftSection>
)
