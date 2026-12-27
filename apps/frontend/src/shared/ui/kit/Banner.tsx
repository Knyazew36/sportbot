import { type LucideIcon, XIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Text } from './Typography'

// Жёлтый не бывает фоном: предупреждение — чернильная плашка с жёлтым знаком
const TONE = {
  info: 'bg-sb-tint text-sb-ink [--sb-focus:var(--sb-blue)]',
  warn: 'bg-sb-ink text-sb-paper [--sb-focus:var(--sb-paper)]',
  success: 'bg-mint text-black [--sb-focus:#0a0a0a]',
  danger: 'bg-sb-danger/10 text-sb-danger [--sb-focus:var(--sb-danger)]',
} as const

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))'

const PRESS = 'transition-transform select-none active:scale-[0.98] motion-reduce:transition-none'

type BannerAction = {
  label: string
  to?: string
  /** Внешняя ссылка: открывается в новой вкладке */
  href?: string
  onClick?: () => void
  disabled?: boolean
}

type BannerProps = {
  tone?: keyof typeof TONE
  icon?: LucideIcon
  children: ReactNode
  action?: BannerAction
  onDismiss?: () => void
  className?: string
}

// Узкая плашка статуса или разрешения над содержимым
export const Banner = ({ tone = 'info', icon: Icon, children, action, onDismiss, className }: BannerProps) => {
  const handleAction = () => {
    haptic.tap()
    action?.onClick?.()
  }
  const actionClass = cn(
    'inline-flex h-9 shrink-0 items-center rounded-full bg-[color-mix(in_oklab,currentColor_14%,transparent)] px-3.5 disabled:pointer-events-none disabled:opacity-40',
    PRESS,
    FOCUS,
  )
  const label = action && (
    <Text
      as='span'
      size='xs'
      className='font-semibold'
    >
      {action.label}
    </Text>
  )
  // На чернильной плашке жёлтый знак сидит в чёрном круге: в тёмной теме плашка кремовая, и жёлтый на ней пропадает
  const sign =
    tone === 'warn' ? (
      <span className='text-voltage flex size-7 shrink-0 items-center justify-center rounded-full bg-[#0a0a0a]'>
        {Icon ? (
          <Icon
            className='size-4'
            aria-hidden
          />
        ) : (
          <span className='bg-voltage size-2 rounded-full' />
        )}
      </span>
    ) : (
      Icon && (
        <Icon
          className={cn('size-4.5 shrink-0', tone === 'info' && 'text-sb-blue')}
          aria-hidden
        />
      )
    )

  return (
    <div
      role={tone === 'danger' ? 'alert' : undefined}
      className={cn('rounded-tile flex items-center gap-3 px-4 py-3', TONE[tone], className)}
    >
      {sign}
      <Text
        as='div'
        size='xs'
        className='min-w-0 flex-1 font-medium'
      >
        {children}
      </Text>
      {action &&
        (action.to && !action.disabled ? (
          <Link
            to={action.to}
            className={actionClass}
            onClick={handleAction}
          >
            {label}
          </Link>
        ) : action.href && !action.disabled ? (
          <a
            href={action.href}
            target='_blank'
            rel='noopener noreferrer'
            className={actionClass}
            onClick={handleAction}
          >
            {label}
          </a>
        ) : (
          <button
            type='button'
            className={actionClass}
            disabled={action.disabled}
            onClick={handleAction}
          >
            {label}
          </button>
        ))}
      {onDismiss && (
        <button
          type='button'
          aria-label='Скрыть'
          className={cn('-mr-2 flex size-9 shrink-0 items-center justify-center rounded-full', PRESS, FOCUS)}
          onClick={() => {
            haptic.tap()
            onDismiss()
          }}
        >
          <XIcon
            className='size-4'
            aria-hidden
          />
        </button>
      )}
    </div>
  )
}
