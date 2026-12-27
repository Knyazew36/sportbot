import { CheckIcon, FlameIcon, XIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { Poster, Text, Title } from '@/shared/ui/kit/Typography'

import { STREAK_DAYS, type WeekDay, type WeekMark } from '../model/concept-data'

const DOT: Record<WeekMark, string> = {
  done: 'bg-sb-blue text-sb-paper',
  missed: 'bg-sb-ink/8 text-sb-ink/45',
  plan: 'border-sb-ink/35 border-[1.5px] border-dashed',
  rest: 'text-sb-ink/35',
}

const MARK_LABEL: Record<WeekMark, string> = {
  done: 'тренировка',
  missed: 'пропуск',
  plan: 'по плану',
  rest: 'отдых',
}

type HomeTopProps = { headline: string; week: WeekDay[] }

// Верх главной: что за день и как идёт неделя. Серия — одной пилюлей справа, не отдельным блоком
export const HomeTop = ({ headline, week }: HomeTopProps) => {
  const done = week.filter(d => d.mark === 'done').length
  const planned = week.filter(d => d.mark !== 'rest').length

  return (
    <header className='flex flex-col gap-5 px-5 pt-4'>
      <div className='flex items-start justify-between gap-3'>
        <div className='flex min-w-0 flex-col gap-1'>
          <Text
            size='sm'
            className='text-sb-ink/55'
          >
            Суббота, 26 декабря
          </Text>
          <Title
            as='h1'
            size='2xl'
          >
            {headline}
          </Title>
        </div>
        <div
          className='bg-sb-ink text-sb-paper flex h-10 shrink-0 items-center gap-1.5 rounded-full pr-3.5 pl-2.5'
          aria-label={`Серия: ${STREAK_DAYS} дней подряд`}
        >
          <FlameIcon
            className='size-4.5'
            strokeWidth={2.2}
            aria-hidden
          />
          <Poster
            as='span'
            size='sm'
            numeric
          >
            {STREAK_DAYS}
          </Poster>
        </div>
      </div>

      <div className='flex flex-col gap-2.5'>
        <ol className='grid grid-cols-7'>
          {week.map(d => (
            <li
              key={d.date}
              className='flex flex-col items-center gap-1.5'
              aria-label={`${d.date} декабря: ${MARK_LABEL[d.mark]}`}
            >
              <Text
                as='span'
                size='2xs'
                className={cn(d.isToday ? 'text-sb-ink font-semibold' : 'text-sb-ink/45')}
              >
                {d.letter}
              </Text>
              <span
                className={cn(
                  'flex size-10 items-center justify-center rounded-full text-[15px] font-semibold',
                  DOT[d.mark],
                  // Сегодня ещё не закрыто — сплошное кольцо вместо пунктира плана
                  d.isToday && d.mark !== 'done' && 'border-sb-ink text-sb-ink border-2 border-solid',
                )}
              >
                {d.mark === 'done' ? (
                  <CheckIcon
                    className='size-4.5'
                    strokeWidth={3}
                    aria-hidden
                  />
                ) : d.mark === 'missed' ? (
                  <XIcon
                    className='size-4'
                    strokeWidth={2.5}
                    aria-hidden
                  />
                ) : (
                  d.date
                )}
              </span>
            </li>
          ))}
        </ol>
        <Text
          size='xs'
          className='text-sb-ink/55 text-center'
        >
          На неделе {done} из {planned}, серия {STREAK_DAYS} дней
        </Text>
      </div>
    </header>
  )
}
