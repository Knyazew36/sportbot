import { deltaText, setText, type StatsRecord } from '@sportbot/api/entities/stats'
import { type Href, router } from 'expo-router'
import { Trophy } from 'lucide-react-native'

import { formatDate } from '@/shared/lib/format'
import { Icon } from '@/shared/ui/kit/Icon'
import { ListRow } from '@/shared/ui/kit/ListRow'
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
  <ListRow
    lead={
      <Icon
        as={Trophy}
        className='text-sb-gold size-4'
      />
    }
    title={record.name}
    meta={`${formatDate(record.date, 'd MMM')} · ${setText(record.previous, record.unit, record.weightMode)} → ${setText(record.set, record.unit, record.weightMode)}`}
    onPress={() => router.push(to)}
    trail={
      <Poster
        size='sm'
        tone='primary'
        numeric
      >
        {gainText(record)}
      </Poster>
    }
  />
)
