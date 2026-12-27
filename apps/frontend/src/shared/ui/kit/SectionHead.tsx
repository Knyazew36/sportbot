import { Link } from 'react-router'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Text, Title } from './Typography'

type SectionHeadProps = {
  title: string
  /** Действие справа: переход (to) или кнопка (onClick) */
  action?: { label: string; to?: string; onClick?: () => void }
  className?: string
}

const ACTION =
  'text-sb-blue shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))'

// Заголовок секции ленты с необязательным «показать всё»
export const SectionHead = ({ title, action, className }: SectionHeadProps) => {
  const handleClick = () => {
    haptic.tap()
    action?.onClick?.()
  }
  const label = action && (
    <Text
      as='span'
      size='sm'
      className='font-medium'
    >
      {action.label}
    </Text>
  )

  return (
    <div className={cn('flex items-baseline justify-between gap-3 px-5', className)}>
      <Title
        as='h2'
        size='lg'
        className='min-w-0'
      >
        {title}
      </Title>
      {action &&
        (action.to ? (
          <Link
            to={action.to}
            className={ACTION}
            onClick={handleClick}
          >
            {label}
          </Link>
        ) : (
          <button
            type='button'
            className={ACTION}
            onClick={handleClick}
          >
            {label}
          </button>
        ))}
    </div>
  )
}
