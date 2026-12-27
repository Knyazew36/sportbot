import { Area, AreaChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { useState } from 'react'

import { PointerIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { levelDomain, tickIndexes } from './trend-ticks'
import { Poster, Text } from './Typography'

type Point = {
  /** Подпись на оси: «21 окт.» */
  label: string
  /** Подпись выбранной точки, если нужна длиннее оси: «21 октября». По умолчанию — label */
  title?: string
  value: number
}

const defaultFormat = (v: number) => v.toString().replace('.', ',')

// На длинном ряду точки сливаются в сплошную полосу и только мешают линии
const MAX_DOTS = 40

type TickProps = {
  x?: number | string
  y?: number | string
  index?: number
  payload?: { value?: unknown }
}

type StepChartProps = {
  data: Point[]
  /** Точка, выбранная до первого нажатия; по умолчанию — последняя. У недель — последняя завершённая: текущая ещё идёт */
  initial?: number
  unit: string
  /** Как писать значение: для времени — «1:51», а не «111» */
  format?: (value: number) => string
  /** Ступенька — рабочий вес держится до следующего прироста; линия — для плавных рядов вроде веса тела */
  curve?: 'step' | 'line'
  /** Подсказка, пока точка не выбрана: что именно нажимается — день или неделя */
  hint?: string
  className?: string
}

// График уровня (вес подхода, расчётный максимум, вес тела): линия без заливки — шкала идёт не от нуля,
// а площадь под линией читалась бы как количество. Границы шкалы подписаны: минимум и максимум ряда.
// Для сумм по неделям — BarTrend, столбцы от нуля.
// Значение дня — строкой над графиком, а не всплывашкой: всплывашка у краёв уезжает за график.
// Пока день не выбран, строка показывает последний и подсказывает, что точки нажимаются
export const StepChart = ({ data, initial, unit, format = defaultFormat, curve = 'step', hint = 'нажми на день', className }: StepChartProps) => {
  const [picked, setPicked] = useState<number | null>(null)
  const last = data.length - 1
  const start = initial != null && initial >= 0 && initial <= last ? initial : last
  const index = picked != null && picked <= last ? picked : start
  const point = data[index]
  const ticks = tickIndexes(data.length)
  const scale = levelDomain(data.map(p => p.value))
  const scaleLabel = (value: number) => ({
    value: `${format(value)}${unit ? ` ${unit}` : ''}`,
    position: 'insideBottomRight' as const,
    fontSize: 11,
    fill: 'color-mix(in oklab, var(--sb-ink) 55%, transparent)',
  })
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Ось по номеру точки, а не по подписи: у двух точек может совпасть дата, и по подписи они слипнутся
  const rows = data.map((p, i) => ({ ...p, i }))

  const pick = (next: number | string | null | undefined) => {
    const i = Number(next)
    if (next == null || Number.isNaN(i) || i === picked) return
    haptic.select()
    setPicked(i)
  }

  // Подпись даты по центру точки обрезается краем графика у первой и последней точки — их прижимаем внутрь
  const EdgeTick = ({ x = 0, y = 0, index: i = 0, payload }: TickProps) => {
    if (!ticks.has(i)) return null
    const anchor = i === 0 ? 'start' : i === last ? 'end' : 'middle'
    return (
      <text
        x={Number(x)}
        y={Number(y)}
        dy={12}
        textAnchor={anchor}
        fontSize={11}
        fill='color-mix(in oklab, var(--sb-ink) 55%, transparent)'
      >
        {data[Number(payload?.value)]?.label ?? ''}
      </text>
    )
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className='flex min-h-12 items-end justify-between gap-3 px-2'>
        {point && (
          <div className='min-w-0'>
            <Poster
              size='md'
              numeric
              className='normal-case'
            >
              {format(point.value)}
              {unit && ` ${unit}`}
            </Poster>
            <Text
              size='xs'
              className='text-sb-ink/55 mt-1.5'
            >
              {picked == null && index === last ? 'последняя, ' : ''}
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
      <div
        role='img'
        aria-label={
          data.length
            ? `График: от ${format(scale.min)} до ${format(scale.max)}${unit ? ` ${unit}` : ''}, последнее значение ${format(data[last]!.value)}`
            : undefined
        }
        className='h-[190px]'
      >
        <ResponsiveContainer>
          <AreaChart
            data={rows}
            margin={{ top: 12, right: 8, bottom: 0, left: 8 }}
            onClick={s => pick(s.activeTooltipIndex)}
            onMouseMove={s => s.isTooltipActive && pick(s.activeTooltipIndex)}
            className='cursor-pointer outline-none [&_*]:outline-none'
          >
            {/* Вместо безымянной сетки — две подписанные линии: максимум и минимум ряда */}
            <ReferenceLine
              y={scale.max}
              stroke='color-mix(in oklab, var(--sb-ink) 10%, transparent)'
              strokeWidth={1}
              label={scaleLabel(scale.max)}
            />
            {scale.max > scale.min && (
              <ReferenceLine
                y={scale.min}
                stroke='color-mix(in oklab, var(--sb-ink) 10%, transparent)'
                strokeWidth={1}
                label={scaleLabel(scale.min)}
              />
            )}
            <XAxis
              dataKey='i'
              tickLine={false}
              axisLine={false}
              interval={0}
              // Отступ по краям, чтобы крайние точки не резались, а у ступеньки было видно последнее значение
              padding={{ left: 6, right: 6 }}
              tick={EdgeTick}
            />
            <YAxis
              hide
              domain={[scale.low, scale.high]}
            />
            {/* Всплывашка не нужна, но без Tooltip график не сообщает, какая точка под пальцем */}
            <Tooltip
              content={() => null}
              cursor={false}
            />
            <Area
              // Ступенька с центром на точке: у каждого дня своя площадка, последний не схлопывается в черту у края
              // Линия — прямыми отрезками: сглаживание дорисовывало бы плавность между редкими замерами
              type={curve === 'step' ? 'step' : 'linear'}
              dataKey='value'
              stroke='var(--sb-blue)'
              strokeWidth={2.5}
              strokeLinecap='round'
              strokeLinejoin='round'
              fill='none'
              dot={
                data.length <= MAX_DOTS
                  ? { r: 3, fill: 'var(--sb-blue)', stroke: 'var(--sb-sheet)', strokeWidth: 1.5 }
                  : false
              }
              activeDot={false}
              animationDuration={1200}
              isAnimationActive={!still}
            />
            {point && (
              <ReferenceLine
                x={index}
                stroke='var(--sb-ink)'
                strokeWidth={1}
                strokeDasharray='3 3'
              />
            )}
            {point && (
              <ReferenceDot
                x={index}
                y={point.value}
                r={6}
                fill='var(--sb-blue)'
                stroke='var(--sb-sheet)'
                strokeWidth={2}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
