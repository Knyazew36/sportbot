import { TimerIcon, UtensilsIcon } from 'lucide-react'
import { Link } from 'react-router'

import {
  clockOf,
  type Fasting,
  fastingNow,
  formatElapsed,
  formatFastDuration,
  protocolLabel,
  useFinishFast,
  useStartFast,
} from '@sportbot/api/entities/fasting'
import { ROUTES } from '@/shared/config/paths'
import { useNow } from '@/shared/lib/hooks/use-now'
import { haptic } from '@/shared/miniapp'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { Ring } from '@/shared/ui/kit/Ring'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Text, Title } from '@/shared/ui/kit/Typography'

// На главной минуты, а не секунды: частый тик здесь не нужен
const TICK_MS = 10_000

// Голодание на главной: что идёт сейчас и одно действие. Подробности и правка времени — на своём экране
export const FastingTile = ({ data }: { data: Fasting }) => {
  const now = useNow(TICK_MS)
  const start = useStartFast()
  const finish = useFinishFast()
  const state = fastingNow(data.settings, data.fasts, now)
  const pending = start.isPending || finish.isPending

  const view =
    state.phase === 'fasting'
      ? {
          ring: state.progress,
          title: `${formatElapsed(state.elapsedMs)} из ${formatFastDuration(state.fast.targetMinutes)}`,
          note: state.reached ? 'Цель взята — можно есть' : `Можно есть в ${clockOf(state.goalAt)}`,
        }
      : state.phase === 'eating'
        ? {
            ring: 1 - state.progress,
            title: `Окно еды до ${clockOf(state.closesAt)}`,
            note: `Осталось ${formatElapsed(state.leftMs)}`,
          }
        : { ring: 0, title: 'Пора начинать', note: `Окно еды закрылось в ${clockOf(state.closedAt)}` }

  const Icon = state.phase === 'fasting' ? TimerIcon : UtensilsIcon

  return (
    <section
      aria-label='Интервальное голодание'
      className='sb-fast-scope bg-sb-sheet rounded-tile mx-3 flex items-center gap-2 p-3 pr-4'
    >
      <Link
        to={ROUTES.FASTING}
        className='rounded-inner flex min-w-0 flex-1 items-center gap-3 transition-transform select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue)) active:scale-[0.98] motion-reduce:transition-none'
        onClick={haptic.tap}
      >
        <span className='text-sb-blue relative flex shrink-0 items-center justify-center'>
          <Ring
            value={view.ring}
            size={58}
            stroke={5}
            inset={0}
            ticks={false}
            transitionMs={600}
          />
          <Icon
            className='absolute size-5'
            strokeWidth={2.2}
            aria-hidden
          />
        </span>
        <span className='flex min-w-0 flex-col gap-0.5'>
          <Text
            as='span'
            size='xs'
            className='text-sb-ink/55'
          >
            Голодание · {protocolLabel(data.settings.fastMinutes)}
          </Text>
          <Title
            as='span'
            size='md'
          >
            {view.title}
          </Title>
          <Text
            as='span'
            size='xs'
            className='text-sb-ink/55'
          >
            {view.note}
          </Text>
        </span>
      </Link>

      {state.phase !== 'fasting' ? (
        <SoftButton
          variant={state.phase === 'eating' ? 'tonal' : 'primary'}
          size='sm'
          disabled={pending}
          onClick={() => start.mutate(undefined)}
        >
          {state.phase === 'eating' ? 'Начать раньше' : 'Начать'}
        </SoftButton>
      ) : state.reached ? (
        <SoftButton
          variant='success'
          size='sm'
          disabled={pending}
          onClick={() => finish.mutate({ id: state.fast.id })}
        >
          Закончить
        </SoftButton>
      ) : (
        <ConfirmAction
          trigger={
            <SoftButton
              variant='tonal'
              size='sm'
              disabled={pending}
            />
          }
          title='Закончить раньше цели?'
          description={`Прошло ${formatElapsed(state.elapsedMs)} из ${formatFastDuration(state.fast.targetMinutes)}. Запись сохранится, но день в серию не пойдёт.`}
          confirmLabel='Закончить'
          onConfirm={() => finish.mutateAsync({ id: state.fast.id })}
        >
          Закончить
        </ConfirmAction>
      )}
    </section>
  )
}
