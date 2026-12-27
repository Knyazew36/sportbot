import { FlameIcon } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Poster } from './Typography'

type StreakPillProps = {
  count: number
  /** Куда ведёт пилюля; без адреса — просто показатель */
  to?: string
  ariaLabel: string
  className?: string
}

const PILL = 'bg-sb-ink text-sb-paper flex h-10 shrink-0 items-center gap-1.5 rounded-full pr-3.5 pl-2.5'

// Серия одной чернильной пилюлей: видна сразу, но не занимает отдельный блок
export const StreakPill = ({ count, to, ariaLabel, className }: StreakPillProps) => {
  const content = (
    <>
      <FlameIcon
        className='size-4.5'
        strokeWidth={2.2}
        aria-hidden
      />
      <Poster
        as='span'
        size='sm'
        numeric
        aria-hidden
      >
        {count}
      </Poster>
    </>
  )

  if (!to) {
    return (
      <span
        role='img'
        aria-label={ariaLabel}
        className={cn(PILL, className)}
      >
        {content}
      </span>
    )
  }

  return (
    <Link
      to={to}
      aria-label={ariaLabel}
      className={cn(
        PILL,
        'transition-transform active:scale-95 motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
        className,
      )}
      onClick={haptic.tap}
    >
      {content}
    </Link>
  )
}
