import { Link } from 'react-router'

import type { MouseEventHandler, ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

const TONE = {
  sheet: 'bg-sb-sheet',
  outline: 'border-sb-ink/15 border-[1.5px]',
  accent: 'bg-sb-tint',
} as const

const PRESSABLE =
  'block text-left transition-transform select-none active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue)) motion-reduce:transition-none'

type TileProps = {
  tone?: keyof typeof TONE
  /** Плитка-переход */
  to?: string
  /** Плитка-кнопка */
  onClick?: MouseEventHandler<HTMLElement>
  children: ReactNode
  className?: string
  'aria-label'?: string
}

// Тихая плитка-поверхность ленты: подсказки и карточки, которые не должны спорить с карточкой дня
export const Tile = ({ tone = 'sheet', to, onClick, children, className, ...props }: TileProps) => {
  const pressable = Boolean(to || onClick)
  const classes = cn('rounded-tile p-4', TONE[tone], pressable && PRESSABLE, className)
  const handleClick: MouseEventHandler<HTMLElement> = event => {
    haptic.tap()
    onClick?.(event)
  }

  if (to) {
    return (
      <Link
        to={to}
        className={classes}
        onClick={handleClick}
        {...props}
      >
        {children}
      </Link>
    )
  }
  if (onClick) {
    return (
      <button
        type='button'
        className={classes}
        onClick={handleClick}
        {...props}
      >
        {children}
      </button>
    )
  }
  return (
    <div
      className={classes}
      {...props}
    >
      {children}
    </div>
  )
}
