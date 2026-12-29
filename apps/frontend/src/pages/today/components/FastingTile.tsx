import { TimerIcon, UtensilsIcon } from 'lucide-react'
import { Link } from 'react-router'

import {
  clockOf,
  type Fasting,
  fastingNow,
  formatLeft,
} from '@sportbot/api/entities/fasting'
import { ROUTES } from '@/shared/config/paths'
import { useNow } from '@/shared/lib/hooks/use-now'
import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'
import { Ring } from '@/shared/ui/kit/Ring'
import { Text, Title } from '@/shared/ui/kit/Typography'

// На главной минуты, а не секунды: частый тик здесь не нужен
const TICK_MS = 10_000

// Голодание на главной: можно ли сейчас есть и сколько осталось. Действий нет — расписание идёт само,
// «не считать» и история живут на своём экране
export const FastingTile = ({ data }: { data: Fasting }) => {
  const now = useNow(TICK_MS)
  const state = fastingNow(data.settings, data.fasts, now)
  const left = formatLeft(state.leftMs)

  const until =
    state.phase === 'fasting' ? `Не ешь до ${clockOf(state.goalAt)}` : `Можно есть до ${clockOf(state.closesAt)}`
  const view =
    state.phase === 'fasting'
      ? { ring: state.progress, note: state.fast?.skipped ? `${until} · не в зачёте` : until }
      : { ring: 1 - state.progress, note: until }
  // Окно еды — зелёное: цвет отвечает на «можно ли есть» раньше текста
  const color = state.phase === 'fasting' ? 'var(--sb-blue)' : 'var(--sb-go)'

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
        <span
          className={cn(
            'relative flex shrink-0 items-center justify-center',
            state.phase === 'fasting' ? 'text-sb-blue' : 'text-sb-go',
          )}
        >
          <Ring
            value={view.ring}
            bar={color}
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
          <Title
            as='span'
            size='md'
          >
            {left}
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
    </section>
  )
}
