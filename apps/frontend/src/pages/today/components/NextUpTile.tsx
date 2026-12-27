import { pluralize } from '@front-cmdt/utils/pluralize'
import { ChevronRightIcon } from 'lucide-react'

import type { DayToday } from '@sportbot/api/entities/day'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatUpcoming } from '@/shared/lib/format'
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

// Что дальше: ближайший тренировочный день и тренировка по очереди, по нажатию — состав
export const NextUpTile = ({ day }: { day: DayToday }) => {
  const next = day.next
  if (!next?.date) return null

  return (
    <Tile
      to={buildPath(ROUTES.TODAY_WORKOUT, { complexId: next.complexId })}
      className='mx-3 flex items-center gap-3'
    >
      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <Text
          as='span'
          size='xs'
          className='text-sb-ink/55'
        >
          {day.state === 'PAUSE' ? 'После паузы' : 'Следующая'}, {formatUpcoming(next.date, day.date)}
        </Text>
        <Title
          as='span'
          size='md'
        >
          {next.complexName}
        </Title>
        <Text
          as='span'
          size='xs'
          className='text-sb-ink/55'
        >
          {pluralize(next.exerciseCount, EXERCISE_FORMS)}
        </Text>
      </span>
      <ChevronRightIcon
        className='text-sb-ink/35 size-5 shrink-0'
        aria-hidden
      />
    </Tile>
  )
}
