import {
  clockOf,
  eatingProgress,
  eatingStart,
  type Fast,
  type FastingNow,
  type FastingSettings,
  formatElapsed,
  formatElapsedSeconds,
  formatFastDuration,
  isFastCompleted,
  protocolLabel,
} from '@sportbot/api/entities/fasting'

import { cn } from '@/shared/lib/utils'
import { HeroCard, HeroChip, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Text } from '@/shared/ui/kit/Typography'

import type { FastingFlow } from '../model/use-fasting-flow'

import { Dial } from './Dial'

// Кнопка на цветной карточке: берёт цвет текста карточки, а не чернила экрана
const ON_CARD = 'bg-[color-mix(in_oklab,currentColor_15%,transparent)] text-current'
const RING_TRACK = 'color-mix(in oklab, currentColor 30%, transparent)'

type CountRowProps = {
  fast: Fast
  /** Что сказать, пока отрезок в зачёте */
  counted: string
  flow: FastingFlow
  onCard?: boolean
}

// Зачёт отрезка: он идёт в серию сам, единственное действие — попросить его не считать
const CountRow = ({ fast, counted, flow, onCard }: CountRowProps) => (
  <div className='flex items-center justify-between gap-3'>
    <Text
      size='sm'
      className='opacity-80'
    >
      {fast.skipped ? 'Этот отрезок не в зачёте' : counted}
    </Text>
    <SoftButton
      variant='tonal'
      size='sm'
      className={cn('shrink-0', onCard && ON_CARD)}
      disabled={flow.pending}
      onClick={() => flow.setSkipped(fast, !fast.skipped)}
    >
      {fast.skipped ? 'Вернуть' : 'Не считать'}
    </SoftButton>
  </div>
)

type PhaseProps<P extends FastingNow['phase']> = {
  state: Extract<FastingNow, { phase: P }>
  settings: FastingSettings
  flow: FastingFlow
}

// Есть нельзя: кольцо хода отрезка и сколько осталось до еды
const Fasting = ({ state, settings, flow }: PhaseProps<'fasting'>) => {
  const until = clockOf(state.goalAt)

  return (
    <HeroCard
      tone='plan'
      className='mx-3'
    >
      <div className='flex items-center justify-between gap-3'>
        <HeroChip>Режим {protocolLabel(settings.fastMinutes)}</HeroChip>
        <Text
          as='span'
          size='sm'
          className='font-medium'
        >
          Есть нельзя
        </Text>
      </div>

      <Dial
        progress={state.progress}
        label='не ешь ещё'
        time={formatElapsed(state.leftMs)}
        seconds={formatElapsedSeconds(state.leftMs)}
        note={`до ${until}`}
        aria-label={`Не ешь до ${until}, осталось ${formatElapsed(state.leftMs)}`}
        track={RING_TRACK}
      />

      <HeroStats>
        <HeroStat
          label='Начало'
          value={clockOf(state.startedAt)}
        />
        <HeroStat
          label='Можно есть'
          value={until}
        />
        <HeroStat
          label='Прошло'
          value={formatElapsed(state.elapsedMs)}
        />
      </HeroStats>

      {state.fast && (
        <CountRow
          fast={state.fast}
          counted={`Засчитается сам в ${until}`}
          flow={flow}
          onCard
        />
      )}
    </HeroCard>
  )
}

// Окно еды: сколько ещё можно есть и что дальше
const Eating = ({ state, settings, flow }: PhaseProps<'eating'>) => {
  const { fast } = state
  const until = clockOf(state.closesAt)

  return (
    <HeroCard
      tone='calm'
      className='mx-3'
    >
      <div className='flex items-center justify-between gap-3'>
        <HeroChip>Режим {protocolLabel(settings.fastMinutes)}</HeroChip>
        <Text
          as='span'
          size='sm'
          className='text-sb-ink/55'
        >
          Окно еды
        </Text>
      </div>

      <Dial
        progress={eatingProgress(state.leftMs, settings.fastMinutes)}
        label='можно есть ещё'
        time={formatElapsed(state.leftMs)}
        seconds={formatElapsedSeconds(state.leftMs)}
        note={`до ${until}`}
        aria-label={`Можно есть до ${until}, осталось ${formatElapsed(state.leftMs)}`}
        bar='var(--sb-go)'
        track='var(--sb-rule)'
      />

      <Text
        size='sm'
        className='text-sb-ink/70 text-center'
      >
        Окно с {eatingStart(settings.fastStart, settings.fastMinutes)} до {until}. Потом{' '}
        {formatFastDuration(settings.fastMinutes)} без еды
      </Text>

      {/* Запись прежней версии могли закрыть раньше цели — про зачёт у неё спрашивать нечего */}
      {fast && (fast.skipped || isFastCompleted(fast)) && (
        <CountRow
          fast={fast}
          counted='Прошлый отрезок засчитан'
          flow={flow}
        />
      )}
    </HeroCard>
  )
}

type TimerCardProps = {
  settings: FastingSettings
  flow: FastingFlow
}

// Главное на экране: можно ли сейчас есть и сколько осталось. Запускать и останавливать нечего —
// расписание идёт само
export const TimerCard = ({ settings, flow }: TimerCardProps) =>
  flow.state.phase === 'fasting' ? (
    <Fasting
      state={flow.state}
      settings={settings}
      flow={flow}
    />
  ) : (
    <Eating
      state={flow.state}
      settings={settings}
      flow={flow}
    />
  )
