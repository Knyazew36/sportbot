import { CheckIcon, PauseIcon, PlayIcon, TimerResetIcon, XIcon } from 'lucide-react'

import { useEffect, useRef } from 'react'

import { formatSeconds } from '@/shared/lib/hooks/use-deadline-timer'
import { type Measure, rangeText } from '@sportbot/api/lib/measure'
import type { useStopwatch } from '@/shared/lib/hooks/use-stopwatch'
import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'
import { Ring } from '@/shared/ui/kit/Ring'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { timerFontSize } from '@/shared/ui/kit/timer-size'
import { Digits, Poster, Text, Title } from '@/shared/ui/kit/Typography'

import { FocusShell } from './FocusShell'

type FocusSetProps = {
  stopwatch: ReturnType<typeof useStopwatch>
  title: string
  startedAt: string
  setNumber: number
  plannedSets: number
  /** Подход закончен — открыть ввод веса и повторов */
  onDone: () => void
  /** Запустил по ошибке — выйти, ничего не записывая */
  onCancel: () => void
  /** Упражнение на время: план в секундах. Нижняя граница — сигнал «цель есть» */
  target?: { min: number; max: number; measure: Measure }
  /** Сигнал, когда время дошло до нижней границы цели: звук и вибрация из настроек */
  onTarget?: () => void
}

// Идёт подход: секундомер на весь экран. Пауза — если отвлекли посреди подхода, её время в подход не идёт
export const FocusSet = ({
  stopwatch,
  title,
  startedAt,
  setNumber,
  plannedSets,
  onDone,
  onCancel,
  target,
  onTarget,
}: FocusSetProps) => {
  // Сигнал один раз за подход: «Сначала» обнуляет секундомер — сигнал снова ждёт цели
  const signalled = useRef(false)
  const reached = !!target && stopwatch.elapsed >= target.min
  useEffect(() => {
    if (!target) return
    if (!reached) {
      signalled.current = false
      return
    }
    if (signalled.current) return
    signalled.current = true
    onTarget?.()
  }, [reached, target, onTarget])

  return (
  <FocusShell
    title={title}
    startedAt={startedAt}
    sets={{ number: setNumber, done: setNumber - 1, planned: plannedSets }}
    actions={
      <>
        <KeyButton flat
          size='xxl'
          icon={CheckIcon}
          onClick={onDone}
        >
          Закончил подход
        </KeyButton>
        <div className='grid grid-cols-2 gap-2'>
          <SoftButton
            size='lg'
            className='bg-sb-paper'
            onClick={stopwatch.start}
          >
            <TimerResetIcon aria-hidden />
            Сначала
          </SoftButton>
          <SoftButton
            size='lg'
            className='bg-sb-paper'
            onClick={onCancel}
          >
            <XIcon aria-hidden />
            Отменить
          </SoftButton>
        </div>
      </>
    }
  >
    <Poster
      size='hero'
      numeric
      className={cn('whitespace-nowrap', stopwatch.paused && 'opacity-50')}
      style={timerFontSize(formatSeconds(stopwatch.elapsed), 'min(150px, 34vw)', 'calc(min(100vw, 440px) - 40px)')}
    >
      <Digits>{formatSeconds(stopwatch.elapsed)}</Digits>
    </Poster>
    {target && (
      <Text
        size='md'
        tone={reached ? 'primary' : 'muted'}
      >
        {reached ? 'цель есть' : 'цель'}, {rangeText(target.measure, target.min, target.max)}
      </Text>
    )}
    {/* На паузе гасим всё, кроме кнопки «дальше»: взгляд сразу на ней, а случайный тап по тёмному не жмёт «Закончил» или «Отменить» */}
    <div
      aria-hidden
      className={cn(
        'bg-background/85 fixed inset-0 z-10 transition-opacity duration-200',
        stopwatch.paused ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    />
    {/* Кольцо делает оборот за минуту — как секундная стрелка; в центре пауза, палец и взгляд в одной точке */}
    <div className='relative z-20'>
      <Ring
        // Новая минута — новое кольцо: иначе переход с почти полного на пустое крутил бы его назад
        key={Math.floor(stopwatch.elapsedMs / 60_000)}
        value={(stopwatch.elapsedMs % 60_000) / 60_000}
        transitionMs={250}
        size={140}
        stroke={5}
        track='color-mix(in oklab, var(--foreground) 14%, transparent)'
        className='h-auto w-[min(140px,20svh)]'
      />
      <button
        type='button'
        onClick={() => {
          haptic.tap()
          if (stopwatch.paused) stopwatch.resume()
          else stopwatch.pause()
        }}
        aria-label={stopwatch.paused ? 'Продолжить подход' : 'Поставить подход на паузу'}
        className={cn(
          'focus-visible:ring-ring/25 absolute inset-[14%] flex flex-col items-center justify-center rounded-full outline-none transition-[scale,background-color] duration-100 focus-visible:ring-4 active:scale-95',
          stopwatch.paused ? 'bg-(--sb-rest) text-black' : 'bg-foreground text-background',
        )}
      >
        {/* Залитая иконка и жирная подпись: на плотном круге тонкий шрифт терялся */}
        {stopwatch.paused ? (
          <PlayIcon
            className='size-7'
            fill='currentColor'
          />
        ) : (
          <PauseIcon
            className='size-7'
            fill='currentColor'
          />
        )}
        <Title
          as='span'
          size='sm'
          className='mt-1'
        >
          {stopwatch.paused ? 'дальше' : 'пауза'}
        </Title>
      </button>
    </div>
  </FocusShell>
  )
}
