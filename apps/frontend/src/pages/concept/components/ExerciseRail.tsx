import { CheckIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { Poster, Text, Title } from '@/shared/ui/kit/Typography'

import { EXERCISES } from '../model/concept-data'

type ExerciseRailProps = {
  /** Сколько упражнений уже закрыто: в состоянии «идёт» они отмечены, следующее — текущее */
  doneCount?: number
}

// Состав тренировки лентой: листается пальцем, как в приложении, и не растягивает главную на шесть строк
export const ExerciseRail = ({ doneCount }: ExerciseRailProps) => (
  <section className='flex flex-col gap-3'>
    <div className='flex items-baseline justify-between px-5'>
      <Title
        as='h2'
        size='lg'
      >
        Что в тренировке
      </Title>
      <button
        type='button'
        className='text-sb-blue text-[14px] font-medium'
      >
        Все {EXERCISES.length}
      </button>
    </div>
    <ol className='no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-px-5 px-5'>
      {EXERCISES.map((e, i) => {
        const done = doneCount !== undefined && i < doneCount
        const current = doneCount === i
        return (
          <li
            key={e.name}
            className={cn(
              'bg-sb-sheet flex min-h-[148px] w-[150px] shrink-0 snap-start flex-col justify-between gap-3 rounded-[22px] p-4',
              current && 'outline-sb-ink outline-2 -outline-offset-2',
              done && 'opacity-55',
            )}
          >
            <div className='flex items-center justify-between'>
              <Poster
                as='span'
                size='md'
                numeric
                className='text-sb-blue'
              >
                {i + 1}
              </Poster>
              {done && (
                <CheckIcon
                  className='size-4.5'
                  strokeWidth={3}
                  aria-label='сделано'
                />
              )}
              {!done && (
                <Text
                  as='span'
                  size='sm'
                  className='font-semibold'
                >
                  {e.plan}
                </Text>
              )}
            </div>
            <div className='flex flex-col gap-1'>
              <Title
                size='sm'
                className='line-clamp-2'
              >
                {e.name}
              </Title>
              <Text
                size='2xs'
                className='text-sb-ink/55'
              >
                {e.last}
              </Text>
            </div>
          </li>
        )
      })}
    </ol>
  </section>
)
