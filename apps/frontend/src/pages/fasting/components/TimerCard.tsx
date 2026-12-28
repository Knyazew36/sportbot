import { TimerIcon, UtensilsIcon } from 'lucide-react'

import {
  clockOf,
  type FastingNow,
  type FastingSettings,
  formatElapsed,
  formatElapsedSeconds,
  formatFastDuration,
  protocolLabel,
} from '@sportbot/api/entities/fasting'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { HeroCard, HeroChip, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Ring } from '@/shared/ui/kit/Ring'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Digits, Poster, Suffix, Text, Title } from '@/shared/ui/kit/Typography'

import type { FastingFlow } from '../model/use-fasting-flow'

// Второстепенная кнопка на цветной карточке: берёт цвет текста карточки, а не чернила экрана
const ON_CARD = 'bg-[color-mix(in_oklab,currentColor_15%,transparent)] text-current'
const RING_TRACK = 'color-mix(in oklab, currentColor 30%, transparent)'

type Fasting = Extract<FastingNow, { phase: 'fasting' }>

// Идёт голодание: кольцо хода к цели. Цвет палитры — «идёт по плану», мятный — цель взята
const Running = ({ state, settings, flow }: { state: Fasting } & TimerCardProps) => {
  const over = state.elapsedMs - state.targetMs
  const target = formatFastDuration(state.fast.targetMinutes)
  const finish = (
    <KeyButton
      tone='ink'
      flat
      icon={UtensilsIcon}
      disabled={flow.pending}
    >
      Закончить
    </KeyButton>
  )

  return (
    <HeroCard
      tone={state.reached ? 'work' : 'plan'}
      className='mx-3'
    >
      <div className='flex items-center justify-between gap-3'>
        <HeroChip>Режим {protocolLabel(state.fast.targetMinutes)}</HeroChip>
        {/* Что голодание идёт, видно по таймеру — подписываем только взятую цель */}
        {state.reached && (
          <Text
            as='span'
            size='sm'
            className='font-medium'
          >
            Цель взята
          </Text>
        )}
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
          aria-label={`Без еды ${formatElapsed(state.elapsedMs)} из ${target}`}
          className='absolute inset-0 flex flex-col items-center justify-center gap-1.5'
        >
          <Text
            as='span'
            size='xs'
            className='opacity-70'
          >
            без еды
          </Text>
          <Poster
            as='span'
            size='3xl'
            numeric
          >
            <Digits>{formatElapsed(state.elapsedMs)}</Digits>
            <Suffix className='opacity-60'>
              <Digits>{formatElapsedSeconds(state.elapsedMs)}</Digits>
            </Suffix>
          </Poster>
          <Text
            as='span'
            size='sm'
            className='font-medium'
          >
            из {target}
          </Text>
        </div>
      </div>

      <HeroStats>
        <HeroStat
          label='Начал'
          value={clockOf(state.fast.startedAt)}
        />
        <HeroStat
          label='Можно есть'
          value={clockOf(state.goalAt)}
        />
        <HeroStat
          label={state.reached ? 'Сверх цели' : 'Осталось'}
          value={formatElapsed(Math.abs(over))}
        />
      </HeroStats>

      <Text
        size='xs'
        className='text-center text-balance opacity-70'
      >
        Расписание не меняется: голодание начинается само в {settings.fastStart}
      </Text>

      {state.reached ? (
        <KeyButton
          tone='ink'
          flat
          icon={UtensilsIcon}
          disabled={flow.pending}
          onClick={() => void flow.finishNow()}
        >
          Закончить
        </KeyButton>
      ) : (
        <ConfirmAction
          trigger={finish}
          title='Закончить раньше цели?'
          description={`Прошло ${formatElapsed(state.elapsedMs)} из ${target}. Запись сохранится, но день в серию не пойдёт.`}
          confirmLabel='Закончить'
          onConfirm={flow.finishNow}
        >
          Закончить
        </ConfirmAction>
      )}
      <div className='grid grid-cols-2 gap-2'>
        <SoftButton
          variant='tonal'
          className={ON_CARD}
          onClick={() => flow.openMoment('restart')}
        >
          Изменить начало
        </SoftButton>
        <SoftButton
          variant='tonal'
          className={ON_CARD}
          onClick={() => flow.openMoment('finish')}
        >
          Закончил раньше
        </SoftButton>
      </div>
    </HeroCard>
  )
}

type TimerCardProps = {
  settings: FastingSettings
  flow: FastingFlow
}

// Карточка таймера — главное на экране: что идёт сейчас и одно действие
export const TimerCard = ({ settings, flow }: TimerCardProps) => {
  const { state } = flow
  if (state.phase === 'fasting')
    return (
      <Running
        state={state}
        settings={settings}
        flow={flow}
      />
    )

  const eating = state.phase === 'eating'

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
          {eating ? 'Окно еды открыто' : 'Окно еды закрыто'}
        </Text>
      </div>

      <div className='flex flex-col gap-2'>
        <Text
          size='sm'
          className='text-sb-ink/55'
        >
          {eating ? 'До начала голодания' : `Окно закрылось в ${clockOf(state.closedAt)}`}
        </Text>
        {eating ? (
          <Poster
            as='h2'
            size='4xl'
            numeric
          >
            <Digits>{formatElapsed(state.leftMs)}</Digits>
          </Poster>
        ) : (
          <Title
            as='h2'
            size='2xl'
          >
            Пора начинать
          </Title>
        )}
        <Text
          size='sm'
          className='text-sb-ink/70'
        >
          {eating
            ? `Начнётся само в ${clockOf(state.closesAt)} — ${formatFastDuration(settings.fastMinutes)} без еды. Если начать раньше, расписание не изменится`
            : `Прошло ${formatElapsed(state.sinceMs)}. Если с тех пор не ел — запусти таймер с этого времени`}
        </Text>
      </div>

      {state.phase === 'eating' ? (
        // Начнётся и без нажатия — кнопка только отклоняется от расписания, поэтому тихая
        <SoftButton
          variant='tonal'
          disabled={flow.pending}
          onClick={flow.startNow}
        >
          Начать раньше
        </SoftButton>
      ) : (
        <>
          <KeyButton
            tone='blue'
            icon={TimerIcon}
            disabled={flow.pending}
            onClick={flow.startNow}
          >
            Начать сейчас
          </KeyButton>
          <div className='grid grid-cols-2 gap-2'>
            <SoftButton
              variant='tonal'
              disabled={flow.pending}
              onClick={() => flow.startAt(state.closedAt)}
            >
              Начать с {clockOf(state.closedAt)}
            </SoftButton>
            <SoftButton
              variant='tonal'
              onClick={() => flow.openMoment('start')}
            >
              Другое время
            </SoftButton>
          </div>
        </>
      )}
    </HeroCard>
  )
}
