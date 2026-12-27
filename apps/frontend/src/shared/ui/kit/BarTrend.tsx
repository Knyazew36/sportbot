import { useState } from 'react'

import { PointerIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'
import { tickIndexes } from './trend-ticks'
import { Poster, Text } from './Typography'

export type TrendBar = {
  /** Подпись на оси: «с 21 дек» */
  label: string
  /** Подпись выбранного столбца: «неделя с 21 дек · 2 из 3 тренировок». По умолчанию — label */
  title?: string
  /** Значение выбранного столбца строкой, если число с единицей не подходит: «2 из 3» */
  head?: string
  value: number
  /** Потолок столбца контуром: сколько было запланировано. Без него столбец просто залит */
  cap?: number
  /** Интервал ещё идёт: столбец бледный с пунктиром, итог у него не окончательный */
  pending?: boolean
}

const defaultFormat = (v: number) => v.toLocaleString('ru-RU')

type BarTrendProps = {
  data: TrendBar[]
  /** Столбец, выбранный до первого нажатия; по умолчанию — последний */
  initial?: number
  unit: string
  format?: (value: number) => string
  /** Подсказка, пока столбец не выбран: что именно нажимается */
  hint?: string
  /** Линия среднего по завершённым интервалам */
  average?: number
  /** Что нарисовано — для экранного диктора: «Тоннаж по неделям» */
  label: string
  className?: string
}

// Суммы и доли по интервалам (тоннаж за неделю, тренировки из плана): столбцы от нуля — высота и есть количество.
// Линия с обрезанной осью для них врёт: рост на 5% занимал бы всю высоту. Значение столбца — строкой над графиком,
// как у StepChart; справа подписан верх шкалы, низ — всегда ноль
export const BarTrend = ({ data, initial, unit, format = defaultFormat, hint = 'нажми на неделю', average, label, className }: BarTrendProps) => {
  const [picked, setPicked] = useState<number | null>(null)
  const last = data.length - 1
  const start = initial != null && initial >= 0 && initial <= last ? initial : last
  const index = picked != null && picked <= last ? picked : start
  const point = data[index]
  const ticks = tickIndexes(data.length)
  const max = Math.max(1, ...data.map(d => Math.max(d.value, d.cap ?? 0)))
  const share = (v: number) => `${(v / max) * 100}%`

  const pick = (i: number) => {
    if (i === picked) return
    haptic.select()
    setPicked(i)
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className='flex min-h-12 items-end justify-between gap-3'>
        {point && (
          <div className='min-w-0'>
            <Poster
              size='md'
              numeric
              className='normal-case'
            >
              {point.head ?? `${format(point.value)}${unit ? ` ${unit}` : ''}`}
            </Poster>
            {/* Отступ обязателен: у плакатного шрифта тесный межстрочный, подпись без него липнет к числу */}
            <Text
              size='xs'
              className='text-sb-ink/55 mt-1.5'
            >
              {point.title ?? point.label}
            </Text>
          </div>
        )}
        {picked == null && (
          <Text
            as='span'
            size='2xs'
            className='text-sb-ink/55 flex shrink-0 items-center gap-1'
          >
            <PointerIcon
              className='size-3.5'
              aria-hidden
            />
            {hint}
          </Text>
        )}
      </div>
      {/* Верх шкалы — своей строкой над полем: внутри поля подпись ложилась бы на столбцы и линию среднего */}
      <Text
        as='span'
        size='2xs'
        aria-hidden
        className='text-sb-ink/55 -mb-1 self-end'
      >
        {format(max)}
        {unit && ` ${unit}`}
      </Text>
      <div
        role='group'
        aria-label={label}
        className='border-sb-ink/10 relative h-[130px] border-b'
      >
        {average != null && average > 0 && (
          <div
            aria-hidden
            className='border-sb-ink/45 pointer-events-none absolute inset-x-0 z-10 border-t border-dashed'
            style={{ bottom: share(average) }}
          >
            <Text
              as='span'
              size='2xs'
              className='bg-sb-sheet text-sb-ink/55 absolute -top-2 left-0 rounded-full pr-1.5'
            >
              среднее
            </Text>
          </div>
        )}
        <div className='flex h-full items-end gap-1'>
          {data.map((d, i) => (
            <button
              key={i}
              type='button'
              onClick={() => pick(i)}
              aria-pressed={i === index}
              aria-label={`${d.title ?? d.label}${d.pending ? ', ещё идёт' : ''}`}
              className='relative h-full min-w-0 flex-1 rounded-t-[8px] outline-none focus-visible:outline-2 focus-visible:outline-(--sb-focus,var(--sb-blue))'
            >
              {d.cap != null && d.cap > 0 && (
                <span
                  className={cn('absolute inset-x-0 bottom-0 rounded-t-[8px]', i === index ? 'bg-sb-ink/15' : 'bg-sb-ink/6')}
                  style={{ height: share(d.cap) }}
                />
              )}
              <span
                className={cn(
                  'absolute inset-x-0 bottom-0 rounded-t-[8px]',
                  d.pending ? 'border-sb-blue border border-b-0 border-dashed' : 'bg-sb-blue',
                  d.pending && (i === index ? 'bg-sb-blue/30' : 'bg-sb-blue/10'),
                  !d.pending && i !== index && 'opacity-45',
                )}
                style={{ height: share(d.value), minHeight: d.value > 0 ? 4 : 0 }}
              />
            </button>
          ))}
        </div>
      </div>
      <div
        aria-hidden
        className='relative h-4'
      >
        {data.map((d, i) =>
          ticks.has(i) ? (
            <Text
              as='span'
              size='2xs'
              key={i}
              className={cn(
                'text-sb-ink/55 absolute top-0 whitespace-nowrap',
                i === 0 ? 'left-0' : i === last ? 'right-0' : '-translate-x-1/2',
              )}
              style={i === 0 || i === last ? undefined : { left: `${((i + 0.5) / data.length) * 100}%` }}
            >
              {d.label}
            </Text>
          ) : null,
        )}
      </div>
    </div>
  )
}
