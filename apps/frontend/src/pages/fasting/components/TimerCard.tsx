import {
  clockOf,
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
import { Ring } from '@/shared/ui/kit/Ring'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Digits, Poster, Suffix, Text } from '@/shared/ui/kit/Typography'

import type { FastingFlow } from '../model/use-fasting-flow'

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

      <div className='relative mx-auto'>
        <Ring
          value={state.progress}
          size={208}
          stroke={9}
          track={RING_TRACK}
          bar='currentColor'
        />
        <div
          role='timer'
          aria-label={`Не ешь до ${until}, осталось ${formatElapsed(state.leftMs)}`}
          className='absolute inset-0 flex flex-col items-center justify-center gap-1.5'
        >
          <Text
            as='span'
            size='xs'
            className='opacity-70'
          >
            не ешь ещё
          </Text>
          <Poster
            as='span'
            size='3xl'
            numeric
          >
            <Digits>{formatElapsed(state.leftMs)}</Digits>
            <Suffix className='opacity-60'>
              <Digits>{formatElapsedSeconds(state.leftMs)}</Digits>
            </Suffix>
          </Poster>
          <Text
            as='span'
            size='sm'
            className='font-medium'
          >
            до {until}
          </Text>
        </div>
      </div>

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

      <div className='flex flex-col gap-2'>
        <Text
          size='sm'
          className='text-sb-ink/55'
        >
          Можно есть ещё
        </Text>
        <Poster
          as='h2'
          size='4xl'
          numeric
          role='timer'
          aria-label={`Можно есть до ${until}, осталось ${formatElapsed(state.leftMs)}`}
        >
          <Digits>{formatElapsed(state.leftMs)}</Digits>
        </Poster>
        <Text
          size='sm'
          className='text-sb-ink/70'
        >
          Окно с {eatingStart(settings.fastStart, settings.fastMinutes)} до {until}. Потом{' '}
          {formatFastDuration(settings.fastMinutes)} без еды
        </Text>
      </div>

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
