import {
  ArrowRightIcon,
  ClipboardPenIcon,
  FlameIcon,
  PlusIcon,
  SkipForwardIcon,
  TimerIcon,
} from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { formatSeconds } from '@/shared/lib/hooks/use-deadline-timer'
import { cn } from '@/shared/lib/utils'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { Digits } from '@/shared/ui/kit/Typography'

import { TimedLabel } from './TimedLabel'

export type NextMode = 'skip' | 'next' | 'finish'

type WorkoutActionsProps = {
  /** План по подходам выполнен — главным становится переход дальше */
  planDone: boolean
  /** null — переходить некуда: единственное упражнение без подходов */
  next: NextMode | null
  nextPending: boolean
  /** Отдых вручную — когда он не стартует сам после подхода; null — кнопки нет */
  restSeconds: number | null
  /** Отдых свёрнут к экрану упражнения: пока остаток > 0, кнопка отдыха стоит вместо подхода; null — отдых не идёт */
  restLeft?: number | null
  /** Развернуть свёрнутый отдых обратно на весь экран */
  onRestOpen?: () => void
  /** Разминка свёрнута к экрану упражнения: остаток на кнопке рядом с подходом; null — разминки нет */
  warmupLeft?: number | null
  /** Развернуть свёрнутую разминку обратно на весь экран */
  onWarmupOpen?: () => void
  /** Суперсет: номер следующего круга; null — суперсет закончен, круг не начать */
  round?: number | null
  /** Записать круг без секундомера — сразу шторка ввода */
  onRecordRound?: () => void
  onStartSet: () => void
  onRest: () => void
  onNext: () => void
}

export const NEXT_LABEL: Record<NextMode, string> = {
  skip: 'Следующее упражнение',
  next: 'Следующее упражнение',
  finish: 'Завершить тренировку',
}

// Низ экрана упражнения: подход и переход дальше. Переход всегда активен и подписан тем, что сделает
export const WorkoutActions = ({
  planDone,
  next,
  nextPending,
  restSeconds,
  restLeft = null,
  round,
  onRecordRound,
  onStartSet,
  onRest,
  onRestOpen,
  warmupLeft = null,
  onWarmupOpen,
  onNext,
}: WorkoutActionsProps) => {
  const superset = round !== undefined
  // Свёрнутый отдых ещё идёт — вместо подхода кнопка отдыха с остатком, тап разворачивает его.
  // Время вышло — снова обычная кнопка подхода
  const resting = restLeft !== null && restLeft > 0
  const restBack = resting && (
    <KeyButton
      flat
      tone='rest'
      icon={TimerIcon}
      // flex-1 только в ряду круга: в колонке он обнуляет высоту клавиши, и плитка с иконкой упирается в края
      className={cn('min-w-0', superset && 'flex-1')}
      onClick={onRestOpen}
    >
      <TimedLabel
        label='Отдых'
        seconds={restLeft}
      />
    </KeyButton>
  )
  // Ручной старт отдыха — когда он не стартует сам и сейчас не идёт.
  // Всегда своей строкой во всю ширину, как переход дальше: значком в ряду круга он терялся
  const restButton = restLeft === null && restSeconds !== null && (
    <SoftButton
      size='lg'
      className='w-full'
      onClick={onRest}
      aria-label='Начать отдых'
    >
      <TimerIcon aria-hidden />
      Отдых
      <Digits>{formatSeconds(restSeconds)}</Digits>
    </SoftButton>
  )
  // Под подходом, а не вместо: начать подход после разминки — главное действие, разминку он и закончит.
  // Отдельной строкой: в одном ряду с подходом время разминки не влезало и ряд разъезжался
  const warmupBack = warmupLeft !== null && (
    <KeyButton
      flat
      tone='warmup'
      icon={FlameIcon}
      onClick={onWarmupOpen}
      aria-label='Вернуться к разминке'
    >
      <TimedLabel
        label='Разминка'
        seconds={warmupLeft}
      />
    </KeyButton>
  )
  const start = superset ? (
    round !== null && (
      // На 360px «Начать круг» и «Записать» с подписями не влезали и давали боковой скролл — «Записать» значком
      <div className='flex flex-col gap-2'>
        <div className='flex items-start gap-2'>
          {restBack || (
            <KeyButton flat
              tone='blue'
              className='min-w-0 flex-1'
              onClick={onStartSet}
            >
              Начать круг {round}
            </KeyButton>
          )}
          <SoftButton
            variant='tonal'
            size='icon'
            className='rounded-key size-16'
            onClick={onRecordRound}
            aria-label='Записать круг без секундомера'
          >
            <ClipboardPenIcon aria-hidden />
          </SoftButton>
        </div>
        {restButton}
      </div>
    )
  ) : (
    // Ручной отдых отдельной строкой: в одном ряду с подходом кнопка подхода сжималась
    <div className='flex flex-col gap-2'>
      {restBack ||
        // План выполнен — подход не главный: лишний подход только осознанно, а не по привычке нажать синюю
        (planDone ? (
          <SoftButton
            size='lg'
            className='w-full'
            onClick={onStartSet}
          >
            <PlusIcon aria-hidden />
            Ещё подход
          </SoftButton>
        ) : (
          <KeyButton flat
            tone='blue'
            onClick={onStartSet}
          >
            Начать подход
          </KeyButton>
        ))}
      {restButton}
    </div>
  )

  const ForwardIcon = next === 'skip' ? SkipForwardIcon : ArrowRightIcon
  const forward =
    next &&
    // Клавишей переход становится, когда план выполнен или это завершение: иначе главная — подход
    (planDone || next === 'finish' ? (
      <KeyButton
        flat
        tone={next === 'finish' ? 'mint' : 'contrast'}
        icon={ForwardIcon}
        onClick={onNext}
        disabled={nextPending}
      >
        {NEXT_LABEL[next]}
      </KeyButton>
    ) : (
      <SoftButton
        size='lg'
        className='w-full'
        onClick={onNext}
        disabled={nextPending}
      >
        {NEXT_LABEL[next]}
        <ForwardIcon aria-hidden />
      </SoftButton>
    ))

  // Всё сделано, а силы остались — ещё упражнение до завершения, пока тренировка открыта
  const more = next === 'finish' && (
    <SoftLink
      to={ROUTES.WORKOUT_ADD}
      variant='tonal'
      size='lg'
      className='w-full'
    >
      <PlusIcon aria-hidden />
      Ещё упражнение
    </SoftLink>
  )

  return (
    // Фон прозрачнее общего: при 85% размытие почти не видно, а плитки подходов уходят под этот футер
    <StickyFooter className='bg-background/50 flex flex-col items-stretch gap-2'>
      {planDone ? forward : start}
      {!planDone && warmupBack}
      {planDone ? start : forward}
      {planDone && warmupBack}
      {more}
    </StickyFooter>
  )
}
