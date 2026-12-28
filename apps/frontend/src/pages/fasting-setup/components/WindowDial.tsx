import { FlagIcon, TimerIcon, UtensilsIcon } from 'lucide-react'

import { type KeyboardEvent, type PointerEvent, useEffect, useRef } from 'react'

import { eatingStart, formatFastDuration, MINUTES_IN_DAY, toDayMinutes } from '@sportbot/api/entities/fasting'
import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'
import { Poster, Text, Unit } from '@/shared/ui/kit/Typography'

import {
  DIAL,
  dialArc,
  dialMinutes,
  dialPoint,
  type FastWindow,
  moveWindowEnd,
  moveWindowStart,
  nudgeWindow,
  sameWindow,
  shiftWindow,
} from '../model/dial'

type Grip = 'start' | 'end' | 'arc'

const HOURS = Array.from({ length: 24 }, (_, hour) => hour)
const LABELS = [0, 6, 12, 18]
const TICK_RADIUS = DIAL.radius - DIAL.band / 2 - 6
const LABEL_RADIUS = DIAL.radius - DIAL.band / 2 - 26

/** Уже этого окно еды не вмещает значок между краями дуги */
const EAT_ICON_MIN = 3 * 60

const percent = (value: number) => `${(value / DIAL.size) * 100}%`

type HandleProps = {
  edge: 'start' | 'end'
  label: string
  /** Время края, минуты суток */
  at: number
  time: string
  onPointerDown: (event: PointerEvent<HTMLElement>) => void
  onPointerMove: (event: PointerEvent<HTMLElement>) => void
  onPointerUp: () => void
  onStep: (step: number) => void
}

// Край дуги: тянется пальцем, с клавиатуры — стрелками
const Handle = ({ edge, label, at, time, onStep, ...pointer }: HandleProps) => {
  const Icon = edge === 'start' ? TimerIcon : FlagIcon
  const point = dialPoint(at)
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key]
    if (step === undefined) return
    event.preventDefault()
    onStep(step)
  }

  return (
    <button
      type='button'
      role='slider'
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={MINUTES_IN_DAY}
      aria-valuenow={at}
      aria-valuetext={time}
      className={cn(
        // Кружок уже дуги и без тени: целиком лежит на ней, с цветной каймой вокруг, а не свисает с края.
        // Невидимое поле after доводит цель нажатия до 44px
        'bg-sb-paper text-sb-blue absolute flex size-8 -translate-1/2 cursor-grab touch-none items-center justify-center rounded-full after:absolute after:-inset-2',
        'transition-[scale] active:scale-115 active:cursor-grabbing motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
      )}
      style={{ left: percent(point.x), top: percent(point.y) }}
      onKeyDown={onKeyDown}
      onPointerCancel={pointer.onPointerUp}
      {...pointer}
    >
      {/* Таймер — старт голода, флажок — цель. Приборов на краях нет: с ними цветная дуга читалась как время еды */}
      <Icon
        className='size-4.5'
        strokeWidth={2.5}
        aria-hidden
      />
    </button>
  )
}

type WindowDialProps = {
  value: FastWindow
  onChange: (value: FastWindow) => void
  className?: string
}

// Круг суток, как «Сон» в будильнике: дуга — голод. Дугу тянут целиком, край — чтобы изменить длину.
// Страница прокручивается за центр круга и вокруг него: жесты перехватывает только само кольцо
export const WindowDial = ({ value, onChange, className }: WindowDialProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ grip: Grip; grabbedAt: number; origin: FastWindow } | null>(null)
  const start = toDayMinutes(value.start)
  const end = start + value.minutes
  const hours = Math.floor(value.minutes / 60)
  const rest = value.minutes % 60
  // Серый остаток круга — окно еды: значок приборов стоит посередине него, а не на краях цветной дуги
  const eatMinutes = MINUTES_IN_DAY - value.minutes
  const eatPoint = dialPoint(end + eatMinutes / 2)

  const pointerMinutes = (event: PointerEvent) => {
    const box = ref.current!.getBoundingClientRect()
    return dialMinutes(event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2)
  }

  const apply = (next: FastWindow) => {
    if (sameWindow(next, value)) return
    haptic.step()
    onChange(next)
  }

  const grab = (grip: Grip) => (event: PointerEvent<Element>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { grip, grabbedAt: pointerMinutes(event), origin: value }
  }

  const move = (event: PointerEvent) => {
    const active = drag.current
    if (!active) return
    // Отпускание могло потеряться (кнопку отпустили за окном браузера) — без нажатия круг не двигаем
    if (event.pointerType === 'mouse' && event.buttons === 0) return release()
    const at = pointerMinutes(event)
    if (active.grip === 'start') apply(moveWindowStart(value, at))
    else if (active.grip === 'end') apply(moveWindowEnd(value, at))
    else apply(shiftWindow(active.origin, at - active.grabbedAt))
  }

  const release = () => {
    drag.current = null
  }

  // touch-action на частях SVG слушают не все движки (WebView мессенджеров, старый Safari): палец на дуге
  // прокручивал страницу, и жест обрывался. Пока круг тянут, прокрутку отменяем сами — слушатель не пассивный
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const block = (event: TouchEvent) => {
      if (drag.current && event.cancelable) event.preventDefault()
    }
    node.addEventListener('touchmove', block, { passive: false })
    return () => node.removeEventListener('touchmove', block)
  }, [])

  return (
    <div
      ref={ref}
      className={cn('text-sb-ink relative mx-auto aspect-square w-full max-w-[320px] select-none', className)}
    >
      <svg
        viewBox={`0 0 ${DIAL.size} ${DIAL.size}`}
        className='size-full'
        aria-hidden
      >
        <circle
          cx={DIAL.center}
          cy={DIAL.center}
          r={DIAL.radius}
          fill='none'
          stroke='currentColor'
          strokeOpacity={0.07}
          strokeWidth={DIAL.band}
          // Всё кольцо, а не только дуга: палец рядом с краем дуги не должен утащить страницу
          className='touch-none'
        />
        {HOURS.map(hour => {
          const major = hour % 6 === 0
          const from = dialPoint(hour * 60, TICK_RADIUS)
          const to = dialPoint(hour * 60, TICK_RADIUS - (major ? 7 : 4))
          return (
            <line
              key={hour}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke='currentColor'
              strokeOpacity={major ? 0.45 : 0.2}
              strokeWidth={major ? 1.5 : 1}
              strokeLinecap='round'
            />
          )
        })}
        {LABELS.map(hour => {
          const point = dialPoint(hour * 60, LABEL_RADIUS)
          return (
            <text
              key={hour}
              x={point.x}
              y={point.y}
              textAnchor='middle'
              dominantBaseline='central'
              fill='currentColor'
              fillOpacity={0.5}
              className='font-grotesk text-[12px] font-medium'
            >
              {hour}
            </text>
          )
        })}
        <path
          d={dialArc(start, value.minutes)}
          fill='none'
          stroke='var(--sb-blue)'
          strokeWidth={DIAL.band}
          strokeLinecap='round'
          className='cursor-grab touch-none active:cursor-grabbing'
          onPointerDown={grab('arc')}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
        />
      </svg>

      <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5'>
        <Poster
          as='span'
          size='2xl'
          numeric
        >
          {rest ? `${hours}:${String(rest).padStart(2, '0')}` : hours}
          {!rest && <Unit>ч</Unit>}
        </Poster>
        <Text
          as='span'
          size='xs'
          className='text-sb-ink/55'
        >
          без еды
        </Text>
      </div>

      {eatMinutes >= EAT_ICON_MIN && (
        <span
          aria-hidden
          className='text-sb-ink/55 pointer-events-none absolute -translate-1/2'
          style={{ left: percent(eatPoint.x), top: percent(eatPoint.y) }}
        >
          <UtensilsIcon
            className='size-4.5'
            strokeWidth={2.2}
          />
        </span>
      )}

      <Handle
        edge='start'
        label='Начало голода: последняя еда'
        at={start % MINUTES_IN_DAY}
        time={value.start}
        onPointerDown={grab('start')}
        onPointerMove={move}
        onPointerUp={release}
        onStep={step => apply(nudgeWindow(value, 'start', step))}
      />
      <Handle
        edge='end'
        label={`Конец голода: первая еда, ${formatFastDuration(value.minutes)}`}
        at={end % MINUTES_IN_DAY}
        time={eatingStart(value.start, value.minutes)}
        onPointerDown={grab('end')}
        onPointerMove={move}
        onPointerUp={release}
        onStep={step => apply(nudgeWindow(value, 'end', step))}
      />
    </div>
  )
}
