import { PauseIcon, PlayIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Ring } from './Ring'
import { Poster } from './Typography'

type TimerButtonProps = {
  /** Осталось секунд */
  left: number
  total: number
  paused: boolean
  onToggle: () => void
  className?: string
}

// Таймер удержания, совмещённый с управлением: кольцо отсчёта вокруг кнопки паузы, секунды — на самой кнопке.
// Палец и взгляд в одной точке внизу экрана, а верх остаётся под картинку и описание
export const TimerButton = ({ left, total, paused, onToggle, className }: TimerButtonProps) => {
  const seconds = Math.max(left, 0)
  return (
    <div className={cn('relative size-[124px] shrink-0', className)}>
      <Ring
        value={total > 0 ? seconds / total : 0}
        size={124}
        stroke={6}
        className='absolute inset-0'
      />
      <button
        type='button'
        onClick={() => {
          haptic.tap()
          onToggle()
        }}
        aria-label={paused ? `Продолжить, осталось ${seconds} секунд` : `Пауза, осталось ${seconds} секунд`}
        className={cn(
          'absolute inset-[18px] flex flex-col items-center justify-center rounded-full',
          'transition-[scale,background-color] duration-100 active:scale-95 motion-reduce:transition-none',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
          paused ? 'bg-sb-ink/6 text-sb-ink' : 'bg-sb-blue text-sb-paper',
        )}
      >
        <Poster
          as='span'
          size='xl'
          numeric
        >
          {seconds}
        </Poster>
        {paused ? <PlayIcon className='mt-0.5 size-4' /> : <PauseIcon className='mt-0.5 size-4' />}
      </button>
    </div>
  )
}
