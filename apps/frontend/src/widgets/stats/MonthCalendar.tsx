import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { DayCell, DayLegend, MonthGrid } from '@/shared/ui/kit/DayCell'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { CELL_MARK, LEGEND, WEEKDAYS } from './calendar-cells'
import { type DayMark, MARK_LABEL } from './marks'

type MonthCalendarProps = {
  month: string
  /** Сколько пустых клеток до первого числа (понедельник — 0) */
  lead: number
  days: { day: number; mark: DayMark }[]
  selected?: number
  /** Сегодняшнее число, если показан текущий месяц: граница прошлого и будущего */
  today?: number
  /** Итог месяца одной строкой: «9 тренировок, 2 пропуска» — чтобы не пересчитывать клетки */
  summary?: string
  onSelect?: (day: number) => void
  /** Детали выбранного дня под календарём */
  children?: ReactNode
  /** Листание месяцев; без них — только название месяца */
  onPrev?: () => void
  onNext?: () => void
}

// Календарь месяца с отметками дней: тренировка, пропуск, тренировочный день, пауза.
// Нажимается только тренировка — остальные клетки просто показывают отметку
export const MonthCalendar = ({
  month,
  lead,
  days,
  selected,
  today,
  summary,
  onSelect,
  children,
  onPrev,
  onNext,
}: MonthCalendarProps) => (
  <SoftSection title='Календарь'>
    <Tile className='flex flex-col gap-4 px-3'>
      <div className='flex items-center justify-between gap-2'>
        {onPrev ? (
          <SoftButton
            variant='tonal'
            size='icon-sm'
            onClick={onPrev}
            aria-label='Прошлый месяц'
          >
            <ChevronLeftIcon aria-hidden />
          </SoftButton>
        ) : (
          <span className='size-9' />
        )}
        <Title
          as='h3'
          size='md'
          className='min-w-0 text-center'
        >
          {month}
        </Title>
        {onNext ? (
          <SoftButton
            variant='tonal'
            size='icon-sm'
            onClick={onNext}
            aria-label='Следующий месяц'
          >
            <ChevronRightIcon aria-hidden />
          </SoftButton>
        ) : (
          <span className='size-9' />
        )}
      </div>
      {summary && (
        <Text
          size='sm'
          className='text-sb-ink/55 text-center text-balance'
        >
          {summary}
        </Text>
      )}
      <MonthGrid weekdays={WEEKDAYS}>
        {Array.from({ length: lead }, (_, i) => (
          <span key={`lead-${i}`} />
        ))}
        {days.map(({ day, mark }) => {
          const label = `${day} ${month.toLowerCase()}${day === today ? ', сегодня' : ''}: ${MARK_LABEL[mark]}`
          const open = mark === 'done' && onSelect
          return (
            <DayCell
              key={day}
              number={day}
              mark={CELL_MARK[mark]}
              isToday={day === today}
              selected={selected === day}
              onClick={open ? () => onSelect(day) : undefined}
              ariaLabel={open ? `${label}, открыть` : label}
            />
          )
        })}
      </MonthGrid>
      <DayLegend items={LEGEND} />
    </Tile>
    {children}
  </SoftSection>
)
