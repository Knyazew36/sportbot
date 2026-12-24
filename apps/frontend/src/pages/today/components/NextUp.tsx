import { pluralize } from '@front-cmdt/utils/pluralize'
import { Link } from 'react-router'

import type { DayToday } from '@sportbot/api/entities/day'
import { complexLetter } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatUpcoming } from '@/shared/lib/format'
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { List, ListRow } from '@/shared/ui/kit/ListRow'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Eyebrow, Poster } from '@/shared/ui/kit/Typography'

type NextUpProps = {
  day: DayToday
  /** Начало подписи: «следующая», «после паузы» */
  label?: string
}

// Что дальше: ближайший тренировочный день и комплекс по очереди. По нажатию — страница с составом
export const NextUp = ({ day, label = 'следующая' }: NextUpProps) => {
  const next = day.next
  if (!next) return null
  const index = day.complexes.findIndex(c => c.id === next.complexId)
  const heading = `${label}${next.date ? ` — ${formatUpcoming(next.date, day.date)}` : ''}`

  return (
    <Rise className='px-gutter'>
      <Eyebrow as='p'>{heading}</Eyebrow>
      <List className='mt-2'>
        {/* Вся строка ведёт на состав: ссылка растянута на строку */}
        <ListRow
          className='hover:bg-accent/60 -mx-gutter px-gutter relative transition-colors'
          title={
            <Link
              to={buildPath(ROUTES.TODAY_WORKOUT, { complexId: next.complexId })}
              className="text-left after:absolute after:inset-0 after:content-[''] block w-full"
            >
              {next.complexName}
            </Link>
          }
          meta={`${pluralize(next.exerciseCount, EXERCISE_FORMS)} · по очереди`}
          trail={
            index >= 0 && (
              <Poster
                as='span'
                size='2xl'
                tone='faint'
              >
                {complexLetter(index)}
              </Poster>
            )
          }
        />
      </List>
    </Rise>
  )
}
