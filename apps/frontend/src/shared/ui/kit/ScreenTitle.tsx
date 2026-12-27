import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { Text, Title } from './Typography'

type ScreenTitleProps = {
  title: ReactNode
  /** Строка над заголовком */
  lead?: ReactNode
  /** Пояснение под заголовком */
  description?: ReactNode
  as?: 'h1' | 'h2'
  /** Кнопка справа */
  action?: ReactNode
  className?: string
}

// Крупный заголовок экрана обычным регистром
export const ScreenTitle = ({ title, lead, description, as = 'h1', action, className }: ScreenTitleProps) => (
  <header className={cn('px-inset flex items-start justify-between gap-3', className)}>
    <div className='flex min-w-0 flex-col gap-1.5'>
      {lead && (
        <Text
          size='sm'
          className='text-sb-ink/55'
        >
          {lead}
        </Text>
      )}
      <Title
        as={as}
        size='3xl'
        className='text-sb-ink text-balance'
      >
        {title}
      </Title>
      {description && (
        <Text
          as='div'
          className='text-sb-ink/70'
        >
          {description}
        </Text>
      )}
    </div>
    {action && <div className='shrink-0'>{action}</div>}
  </header>
)
