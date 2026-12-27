import { deltaText, setText, type StatsRecord } from '@sportbot/api/entities/stats'
import type { Href } from 'expo-router'
import { Trophy } from 'lucide-react-native'

import { formatDate } from '@/shared/lib/format'
import { Row } from '@/shared/ui/kit/RowGroup'
import { Poster } from '@/shared/ui/kit/Typography'

type RecordRowProps = { record: StatsRecord; to: Href }

const round1 = (value: number) => Math.round(value * 10) / 10

/** На сколько побит прежний лучший подход: в весе, а при том же весе — в повторах */
const gainText = ({ unit, set, previous }: StatsRecord) => {
  if (unit !== 'kg') return deltaText(round1(set.value - previous.value), unit)
  return set.weight !== previous.weight
    ? deltaText(round1(set.weight - previous.weight), 'kg')
    : deltaText(set.reps - previous.reps, 'reps')
}

// Личный рекорд — порт widgets/stats/RecordRow.tsx: прирост крупно, под названием — «было → стало».
// Строка ведёт на прогресс упражнения
export const RecordRow = ({ record, to }: RecordRowProps) => (
  <Row
    icon={Trophy}
    tone='gold'
    title={record.name}
    to={to}
    meta={`${formatDate(record.date, 'd MMM')}, ${setText(record.previous, record.unit, record.weightMode)} → ${setText(record.set, record.unit, record.weightMode)}`}
    trail={
      <Poster
        size='xs'
        numeric
        numberOfLines={1}
        className='text-sb-blue normal-case'
      >
        {gainText(record)}
      </Poster>
    }
  />
)
