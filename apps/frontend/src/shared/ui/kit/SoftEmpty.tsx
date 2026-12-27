import { InboxIcon, type LucideIcon, TriangleAlertIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { Text, Title } from './Typography'

type SoftEmptyProps = {
  icon?: LucideIcon
  title: string
  description?: ReactNode
  /** Кнопки */
  action?: ReactNode
  tone?: 'empty' | 'error'
  className?: string
}

// Пустое состояние и ошибка
export const SoftEmpty = ({ icon, title, description, action, tone = 'empty', className }: SoftEmptyProps) => {
  const error = tone === 'error'
  const Icon = icon ?? (error ? TriangleAlertIcon : InboxIcon)
  return (
    <div
      role={error ? 'alert' : undefined}
      className={cn('px-inset text-sb-ink flex flex-col items-center gap-4 py-8 text-center', className)}
    >
      <span
        className={cn(
          'flex size-14 items-center justify-center rounded-full',
          error ? 'bg-sb-danger/10 text-sb-danger' : 'bg-sb-ink/6',
        )}
      >
        <Icon
          className='size-6'
          aria-hidden
        />
      </span>
      <div className='flex flex-col gap-2'>
        <Title
          as='h2'
          size='lg'
          className='text-balance'
        >
          {title}
        </Title>
        {description && (
          <Text
            as='div'
            size='sm'
            className='text-sb-ink/55 max-w-xs text-balance'
          >
            {description}
          </Text>
        )}
      </div>
      {action && <div className='flex w-full max-w-xs flex-col gap-2'>{action}</div>}
    </div>
  )
}
