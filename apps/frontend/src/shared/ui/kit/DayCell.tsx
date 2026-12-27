import { PauseIcon, XIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { DAY_MARK_CLASS, DAY_TODAY_CLASS, type DayCellMark } from './day-marks'
import { Text } from './Typography'

const SIGN = { missed: XIcon, paused: PauseIcon } as const

type DayCellProps = {
  number: number | string
  mark: DayCellMark
  isToday?: boolean
  /** День соседнего месяца */
  outside?: boolean
  selected?: boolean
  onClick?: () => void
  ariaLabel: string
  className?: string
}

// День месячного календаря. Число видно всегда — в сетке месяца дату иначе не найти;
// пропуск и паузу отличает ещё и значок, а не только цвет
export const DayCell = ({ number, mark, isToday, outside, selected, onClick, ariaLabel, className }: DayCellProps) => {
  const Sign = mark === 'missed' || mark === 'paused' ? SIGN[mark] : null
  const circle = cn(
    'font-grotesk relative flex size-10 items-center justify-center rounded-full text-[15px] font-semibold tabular-nums',
    DAY_MARK_CLASS[mark],
    isToday && mark !== 'done' && DAY_TODAY_CLASS,
    selected && 'ring-sb-ink ring-offset-(--sb-sheet) ring-2 ring-offset-2',
    outside && 'opacity-35',
    className,
  )
  const content = (
    <>
      {number}
      {Sign && (
        <Sign
          className='absolute bottom-0.5 size-2.5'
          strokeWidth={3}
          aria-hidden
        />
      )}
      {/* Засчитанный сегодняшний день кольцо не получает — отмечаем точкой */}
      {isToday && mark === 'done' && <span className='absolute bottom-1 size-1 rounded-full bg-current' />}
    </>
  )

  return onClick ? (
    <button
      type='button'
      aria-label={ariaLabel}
      aria-pressed={selected}
      aria-current={isToday ? 'date' : undefined}
      className={cn(
        circle,
        'transition-transform select-none active:scale-95 motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--sb-focus,var(--sb-blue))',
      )}
      onClick={() => {
        haptic.tap()
        onClick()
      }}
    >
      {content}
    </button>
  ) : (
    <span
      role='img'
      aria-label={ariaLabel}
      aria-current={isToday ? 'date' : undefined}
      className={circle}
    >
      {content}
    </span>
  )
}

// Сетка месяца с шапкой дней недели. Пустые ячейки перед первым числом кладёт вызывающий
export const MonthGrid = ({
  weekdays,
  children,
  className,
}: {
  weekdays: string[]
  children: ReactNode
  className?: string
}) => (
  <div className={cn('grid grid-cols-7 justify-items-center gap-y-2', className)}>
    {weekdays.map(day => (
      <Text
        key={day}
        as='span'
        size='2xs'
        aria-hidden
        className='text-sb-ink/45'
      >
        {day}
      </Text>
    ))}
    {children}
  </div>
)

// Легенда меток дня: тот же кружок и значок, что в клетке, — пропуск и паузу различает не только цвет
export const DayLegend = ({ items, className }: { items: { mark: DayCellMark; label: string }[]; className?: string }) => (
  <ul className={cn('flex flex-wrap justify-center gap-x-4 gap-y-2', className)}>
    {items.map(({ mark, label }) => {
      const Sign = mark === 'missed' || mark === 'paused' ? SIGN[mark] : null
      return (
        <Text
          key={mark}
          as='li'
          size='2xs'
          className='text-sb-ink/55 flex items-center gap-1.5'
        >
          <span
            aria-hidden
            className={cn('flex size-4 items-center justify-center rounded-full', DAY_MARK_CLASS[mark])}
          >
            {Sign && (
              <Sign
                className='size-2.5'
                strokeWidth={3}
              />
            )}
          </span>
          {label}
        </Text>
      )
    })}
  </ul>
)
