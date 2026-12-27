import { CheckIcon, PauseIcon, XIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { DAY_MARK_CLASS, DAY_TODAY_CLASS } from './day-marks'
import { Text } from './Typography'

export type WeekDot = {
  key: string
  /** «Пн» */
  label: string
  number: number | string
  mark: 'done' | 'missed' | 'paused' | 'plan' | 'rest'
  isToday?: boolean
  ariaLabel: string
  onClick?: () => void
}

const DotContent = ({ day }: { day: WeekDot }) => {
  if (day.mark === 'done')
    return (
      <CheckIcon
        className='size-4.5'
        strokeWidth={3}
        aria-hidden
      />
    )
  if (day.mark === 'missed')
    return (
      <XIcon
        className='size-4'
        strokeWidth={2.5}
        aria-hidden
      />
    )
  if (day.mark === 'paused')
    return (
      <PauseIcon
        className='size-4'
        strokeWidth={2.5}
        aria-hidden
      />
    )
  return day.number
}

// Неделя кружками: ход недели виден одним взглядом, без календаря
export const WeekDots = ({ days, className }: { days: WeekDot[]; className?: string }) => (
  <ol className={cn('grid grid-cols-7', className)}>
    {days.map(day => {
      const circle = cn(
        'font-grotesk flex size-10 items-center justify-center rounded-full text-[15px] font-semibold',
        DAY_MARK_CLASS[day.mark],
        // Сегодня ещё не закрыто — сплошное кольцо вместо пунктира плана
        day.isToday && day.mark !== 'done' && DAY_TODAY_CLASS,
      )
      return (
        <li
          key={day.key}
          className='flex flex-col items-center gap-1.5'
          aria-current={day.isToday ? 'date' : undefined}
        >
          <Text
            as='span'
            size='2xs'
            aria-hidden
            className={day.isToday ? 'text-sb-ink font-semibold' : 'text-sb-ink/45'}
          >
            {day.label}
          </Text>
          {day.onClick ? (
            <button
              type='button'
              aria-label={day.ariaLabel}
              className={cn(
                circle,
                'transition-transform active:scale-95 motion-reduce:transition-none',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
              )}
              onClick={() => {
                haptic.tap()
                day.onClick?.()
              }}
            >
              <DotContent day={day} />
            </button>
          ) : (
            <span
              role='img'
              aria-label={day.ariaLabel}
              className={circle}
            >
              <DotContent day={day} />
            </span>
          )}
        </li>
      )
    })}
  </ol>
)
