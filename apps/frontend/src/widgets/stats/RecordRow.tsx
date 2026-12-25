import { deltaText, setText, type StatsRecord } from '@sportbot/api/entities/stats'
import { TrophyIcon } from 'lucide-react'
import { Link } from 'react-router'

import { formatDate } from '@/shared/lib/format'
import { ListRow } from '@/shared/ui/kit/ListRow'
import { Poster } from '@/shared/ui/kit/Typography'

type RecordRowProps = { record: StatsRecord; to: string }

const round1 = (value: number) => Math.round(value * 10) / 10

/** На сколько побит прежний лучший подход: в весе, а при том же весе — в повторах */
const gainText = ({ unit, set, previous }: StatsRecord) => {
  if (unit !== 'kg') return deltaText(round1(set.value - previous.value), unit)
  return set.weight !== previous.weight
    ? deltaText(round1(set.weight - previous.weight), 'kg')
    : deltaText(set.reps - previous.reps, 'reps')
}

// Личный рекорд: прирост крупно, под названием — «было → стало». Строка ведёт на прогресс упражнения
export const RecordRow = ({ record, to }: RecordRowProps) => (
  <ListRow
    className='relative'
    lead={<TrophyIcon className='text-sb-gold size-4' />}
    title={
      <Link
        to={to}
        className='underline-offset-4 after:absolute after:inset-0 hover:underline'
      >
        {record.name}
      </Link>
    }
    meta={`${formatDate(record.date, 'd MMM')} · ${setText(record.previous, record.unit, record.weightMode)} → ${setText(record.set, record.unit, record.weightMode)}`}
    trail={
      <Poster
        as='span'
        size='sm'
        tone='primary'
        numeric
      >
        {gainText(record)}
      </Poster>
    }
  />
)
