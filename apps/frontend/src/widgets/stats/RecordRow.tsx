import { deltaText, setText, type StatsRecord } from '@sportbot/api/entities/stats'
import { TrophyIcon } from 'lucide-react'

import { formatDate } from '@/shared/lib/format'
import { IconBadge } from '@/shared/ui/kit/IconBadge'
import { Row } from '@/shared/ui/kit/RowGroup'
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
  <Row
    lead={
      <IconBadge
        icon={TrophyIcon}
        className='bg-sb-gold-tint text-sb-gold size-10'
      />
    }
    title={record.name}
    to={to}
    meta={`${formatDate(record.date, 'd MMM')}, ${setText(record.previous, record.unit, record.weightMode)} → ${setText(record.set, record.unit, record.weightMode)}`}
    trail={
      <Poster
        as='span'
        size='xs'
        tone='primary'
        numeric
        className='whitespace-nowrap normal-case'
      >
        {gainText(record)}
      </Poster>
    }
  />
)
