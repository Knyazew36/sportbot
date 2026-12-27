import type { LucideIcon } from 'lucide-react'

import { useEffect, useRef, useState } from 'react'

import { useCountdown } from '@/shared/lib/hooks/use-countdown'
import { StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { TimerButton } from '@/shared/ui/kit/TimerButton'
import { Text } from '@/shared/ui/kit/Typography'

type SideAction = { label: string; icon: LucideIcon; onClick: () => void; disabled?: boolean }

type HoldControlsProps = {
  holdSeconds: number
  /** Для растяжки «на каждую сторону» — какая сторона сейчас; иначе подпись стороны не показывается */
  side?: 1 | 2
  back: SideAction
  next: SideAction
  /** Время удержания вышло — один раз: звук и вибрация. Дальше человек переходит сам */
  onEnd?: () => void
  /** Отсчёт сразу, без нажатия: «Попробовать» в карточке растяжки — человек уже нажал старт */
  autoStart?: boolean
}

// Боковая кнопка: иконка над подписью — в одну строку кнопки не помещались по бокам от таймера
const SIDE_BUTTON = 'rounded-inner h-14 flex-col gap-0.5 px-3'

// Низ экрана удержания растяжки: таймер вокруг кнопки паузы и два перехода по бокам.
// Общий для заминки и «Попробовать» в карточке растяжки. Отсчёт перезапускается сменой key снаружи.
// В заминке отсчёт ждёт нажатия: сначала прочитать, как встать, и только потом держать
export const HoldControls = ({ holdSeconds, side, back, next, onEnd, autoStart = false }: HoldControlsProps) => {
  const [started, setStarted] = useState(autoStart)
  const [paused, setPaused] = useState(!autoStart)
  const [left] = useCountdown(holdSeconds, { paused })
  const over = left <= 0
  const endedRef = useRef(false)

  useEffect(() => {
    if (!over || endedRef.current) return
    endedRef.current = true
    onEnd?.()
  }, [over, onEnd])

  return (
    <StickyFooter className='block pt-3'>
      <div className='flex items-baseline justify-center gap-2'>
        <Text
          as='span'
          size='sm'
          className={over || !started ? 'text-sb-blue font-medium' : 'text-sb-ink/55'}
        >
          {over ? 'готово' : !started ? 'жми старт' : paused ? 'пауза' : 'держи'}
        </Text>
        {side && (
          <Text
            as='span'
            size='sm'
            className='text-sb-blue'
          >
            {side === 1 ? 'правая сторона' : 'левая сторона'}
          </Text>
        )}
      </div>
      <div className='mt-1 grid grid-cols-[1fr_auto_1fr] items-center gap-3'>
        <SoftButton
          onClick={back.onClick}
          disabled={back.disabled}
          className={`${SIDE_BUTTON} justify-self-start`}
        >
          <back.icon aria-hidden />
          <Text
            as='span'
            size='2xs'
          >
            {back.label}
          </Text>
        </SoftButton>
        <TimerButton
          left={left}
          total={holdSeconds}
          paused={paused}
          onToggle={() => {
            setStarted(true)
            setPaused(p => !p)
          }}
        />
        {/* Когда время вышло, переход дальше становится главным действием */}
        <SoftButton
          variant={over ? 'primary' : 'outline'}
          onClick={next.onClick}
          className={`${SIDE_BUTTON} justify-self-end`}
        >
          <next.icon aria-hidden />
          <Text
            as='span'
            size='2xs'
          >
            {next.label}
          </Text>
        </SoftButton>
      </div>
    </StickyFooter>
  )
}
