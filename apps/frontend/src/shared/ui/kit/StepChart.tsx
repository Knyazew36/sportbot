import { Area, AreaChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { useState } from 'react'

import { PointerIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { levelDomain, tickIndexes } from './trend-ticks'
import { Poster, Text } from './Typography'

type Value = {
  value: number
  /** Значение выбранной точки целиком, если одного числа мало: «65 кг × 8» */
  valueText?: string
  /** Короткая подпись под точкой: повторы «×8» */
  mark?: string
}

type Point = Omit<Value, 'value'> & {
  /** Подпись на оси: «21 окт.» */
  label: string
  /** Подпись выбранной точки, если нужна длиннее оси: «21 октября». По умолчанию — label */
  title?: string
  /** null — в этот день есть только вторая серия */
  value: number | null
  /** Вторая серия — подходы в суперсете: своя пунктирная линия, с основной не соединяется */
  alt?: Value
}

const defaultFormat = (v: number) => v.toString().replace('.', ',')

// На длинном ряду точки сливаются в сплошную полосу и только мешают линии
const MAX_DOTS = 40
// Подписи под точками на 375px не налезают друг на друга примерно до дюжины
const MAX_MARKS = 12

type TickProps = {
  x?: number | string
  y?: number | string
  index?: number
  payload?: { value?: unknown }
}

type DotProps = { cx?: number | null; cy?: number | null; index?: number }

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
  const hasAlt = data.some(p => p.alt)
  const scale = levelDomain(data.flatMap(p => [p.value, p.alt?.value].filter(v => v != null)))
  const altCount = data.filter(p => p.alt).length
  // День только со второй серией показывает её значение
  const shown = (p: Point): Value => (p.value == null ? p.alt! : { ...p, value: p.value })
  const textOf = (v: Value) => v.valueText ?? `${format(v.value)}${unit ? ` ${unit}` : ''}`
  const scaleLabel = (value: number) => ({
    value: `${format(value)}${unit ? ` ${unit}` : ''}`,
    position: 'insideBottomRight' as const,
    fontSize: 11,
    fill: 'color-mix(in oklab, var(--sb-ink) 55%, transparent)',
  })
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Ось по номеру точки, а не по подписи: у двух точек может совпасть дата, и по подписи они слипнутся
  const rows = data.map((p, i) => ({ ...p, i, altValue: p.alt?.value ?? null }))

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

  // Кружок и подпись под ним. Подпись — у той серии, чьё значение показывает день; крайние прижаты внутрь, как даты
  const dot =
    (series: 'main' | 'alt') =>
    ({ cx, cy, index: i = 0 }: DotProps) => {
      const p = data[i]
      const own = series === 'main' ? p?.value != null : Boolean(p?.alt)
      if (!p || !own || cx == null || cy == null) return <g key={`${series}-${i}`} />
      const mark = data.length <= MAX_MARKS && (series === 'main') === (p.value != null) ? shown(p).mark : undefined
      // Одна точка линии не образует — без кружка её не было бы видно и на длинном ряду
      const visible = data.length <= MAX_DOTS || (series === 'alt' && altCount === 1)
      return (
        <g key={`${series}-${i}`}>
          {visible && (
            <circle
              cx={cx}
              cy={cy}
              r={3}
              fill={series === 'main' ? 'var(--sb-blue)' : 'var(--sb-gold)'}
              stroke='var(--sb-sheet)'
              strokeWidth={1.5}
            />
          )}
          {mark && (
            <text
              x={cx}
              y={cy + 16}
              textAnchor={i === 0 && last > 0 ? 'start' : i === last && last > 0 ? 'end' : 'middle'}
              fontSize={11}
              fontWeight={500}
              fill='var(--sb-ink)'
            >
              {mark}
            </text>
          )}
        </g>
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
              {textOf(shown(point))}
            </Poster>
            <Text
              size='xs'
              className='text-sb-ink/55 mt-1.5'
            >
              {picked == null && index === last ? 'последняя, ' : ''}
              {point.title ?? point.label}
              {point.value == null ? ', в суперсете' : ''}
            </Text>
            {point.value != null && point.alt && (
              <Text
                size='xs'
                className='text-sb-gold'
              >
                в суперсете: {textOf(point.alt)}
              </Text>
            )}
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
            ? `График: от ${format(scale.min)} до ${format(scale.max)}${unit ? ` ${unit}` : ''}, последнее значение ${textOf(shown(data[last]!))}${data[last]!.value == null ? ', в суперсете' : ''}`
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
            {/* Ступенька с центром на точке: у каждого дня своя площадка, последний не схлопывается в черту у края.
                Линия — прямыми отрезками: сглаживание дорисовывало бы плавность между редкими замерами.
                Вторая серия — первой в разметке: основная линия лежит поверх */}
            {hasAlt && (
              <Area
                type={curve === 'step' ? 'step' : 'linear'}
                dataKey='altValue'
                connectNulls
                stroke='var(--sb-gold)'
                strokeWidth={2}
                strokeDasharray='5 4'
                strokeLinejoin='round'
                fill='none'
                dot={dot('alt')}
                activeDot={false}
                animationDuration={1200}
                isAnimationActive={!still}
              />
            )}
            <Area
              type={curve === 'step' ? 'step' : 'linear'}
              dataKey='value'
              connectNulls
              stroke='var(--sb-blue)'
              strokeWidth={2.5}
              strokeLinecap='round'
              strokeLinejoin='round'
              fill='none'
              dot={dot('main')}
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
            {point?.alt && (
              <ReferenceDot
                x={index}
                y={point.alt.value}
                r={5}
                fill='var(--sb-gold)'
                stroke='var(--sb-sheet)'
                strokeWidth={2}
              />
            )}
            {point && point.value != null && (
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
      {hasAlt && (
        <div className='flex gap-4 px-2'>
          <Text
            as='span'
            size='2xs'
            className='text-sb-ink/55 flex items-center gap-1.5'
          >
            <span
              className='border-sb-blue w-4 border-t-2'
              aria-hidden
            />
            обычные
          </Text>
          <Text
            as='span'
            size='2xs'
            className='text-sb-ink/55 flex items-center gap-1.5'
          >
            <span
              className='border-sb-gold w-4 border-t-2 border-dashed'
              aria-hidden
            />
            в суперсете
          </Text>
        </div>
      )}
    </div>
  )
}
