import { useState } from 'react'

import { PointerIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'
import { Text } from '@/shared/ui/kit/Typography'

import { Eyebrow, Poster } from './Typography'
import { tickIndexes } from './trend-ticks'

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
  /** Интервал ещё идёт: столбец заштрихован, итог у него не окончательный */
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
            >
              {point.head ?? `${format(point.value)}${unit ? ` ${unit}` : ''}`}
            </Poster>
            {/* Отступ обязателен: у плакатного шрифта тесный межстрочный, подпись без него липнет к числу */}
            <Eyebrow
              as='p'
              className='mt-1.5'
            >
              {point.title ?? point.label}
            </Eyebrow>
          </div>
        )}
        {picked == null && (
          <Eyebrow
            tone='primary'
            className='flex shrink-0 items-center gap-1'
          >
            <PointerIcon className='size-3.5' />
            {hint}
          </Eyebrow>
        )}
      </div>
      {/* Верх шкалы — своей строкой над полем: внутри поля подпись ложилась бы на столбцы и линию среднего */}
      <Text as='span' size='2xs'
        aria-hidden
        className='text-foreground/70 -mb-1 self-end'
      >
        {format(max)}
        {unit && ` ${unit}`}
      </Text>
      <div
        role='group'
        aria-label={label}
        className='border-rule border-b-foreground/70 relative h-[130px] border-t border-b-[1.5px]'
      >
        {average != null && average > 0 && (
          <div
            aria-hidden
            className='border-foreground/60 pointer-events-none absolute inset-x-0 z-10 border-t border-dashed'
            style={{ bottom: share(average) }}
          >
            <Text as='span' size='2xs' className='bg-background text-foreground/70 absolute -top-2 left-0 pr-1'>среднее</Text>
          </div>
        )}
        <div className='flex h-full items-end gap-[3px]'>
          {data.map((d, i) => (
            <button
              key={i}
              type='button'
              onClick={() => pick(i)}
              aria-pressed={i === index}
              aria-label={`${d.title ?? d.label}${d.pending ? ', ещё идёт' : ''}`}
              className='relative h-full min-w-0 flex-1 outline-none'
            >
              {d.cap != null && d.cap > 0 && (
                <span
                  className={cn(
                    'absolute inset-x-0 bottom-0 border-[1.5px] border-b-0',
                    i === index ? 'border-foreground' : 'border-foreground/45',
                  )}
                  style={{ height: share(d.cap) }}
                />
              )}
              <span
                className={cn(
                  'absolute inset-x-0 bottom-0',
                  d.pending ? 'hatch border-foreground/60 border border-b-0 border-dashed' : 'bg-primary',
                  !d.pending && i !== index && 'opacity-55',
                  i === index && 'ring-foreground ring-[1.5px] ring-inset',
                )}
                style={{ height: share(d.value), minHeight: d.value > 0 ? 2 : 0 }}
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
            <Text as='span' size='2xs'
              key={i}
              className={cn(
                'text-foreground/70 absolute top-0 whitespace-nowrap',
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
