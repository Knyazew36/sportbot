import { dialTicks } from '@sportbot/api/entities/fasting'

import { Digits, Poster, Suffix, Text } from '@/shared/ui/kit/Typography'

const SIZE = 300

type DialProps = {
  /** Доля пройденного отрезка 0..1 */
  progress: number
  /** Что отсчитывается: «не ешь ещё», «можно есть ещё» */
  label: string
  time: string
  seconds: string
  /** До какого часа */
  note: string
  'aria-label': string
  bar?: string
  track: string
}

// Крупный циферблат голодания: деления секундомера во всю карточку и остаток внутри. Один на обе фазы
export const Dial = ({ progress, label, time, seconds, note, bar = 'currentColor', track, ...props }: DialProps) => (
  <div className='relative mx-auto w-full max-w-75'>
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className='h-auto w-full'
      aria-hidden
    >
      {dialTicks(progress, SIZE).map(({ done, head, ...line }, i) => (
        <line
          key={i}
          {...line}
          stroke={done || head ? bar : track}
          strokeWidth={head ? 8 : 6}
          strokeLinecap='round'
        />
      ))}
    </svg>
    <div
      role='timer'
      aria-label={props['aria-label']}
      className='absolute inset-0 flex flex-col items-center justify-center gap-2'
    >
      <Text
        as='span'
        size='sm'
        className='opacity-70'
      >
        {label}
      </Text>
      <Poster
        as='span'
        size='4xl'
        numeric
      >
        <Digits>{time}</Digits>
        <Suffix className='opacity-60'>
          <Digits>{seconds}</Digits>
        </Suffix>
      </Poster>
      <Text
        as='span'
        className='font-medium'
      >
        {note}
      </Text>
    </div>
  </div>
)
