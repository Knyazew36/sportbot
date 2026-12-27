import { CloudOffIcon, type LucideIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { EmptyState } from './EmptyState'
import { SkeletonTile } from './Skeleton'
import { SoftEmpty } from './SoftEmpty'

type ScreenStateProps = {
  state: 'loading' | 'empty' | 'error'
  title?: string
  description?: ReactNode
  /** «Повторить» для ошибки, подсказка-действие для пустого списка */
  action?: ReactNode
  /** Иконка ошибки */
  icon?: LucideIcon
  /** Сколько строк-скелетов показать при загрузке */
  rows?: number
  className?: string
}

const DEFAULTS = {
  empty: { title: 'Пока пусто', description: 'Здесь появятся записи.' },
  error: {
    icon: CloudOffIcon,
    title: 'Нет связи',
    description: 'Не получилось загрузить. Проверь интернет и попробуй ещё раз.',
  },
}

// Три обязательных состояния любого списка и экрана данных (frontend-tz, раздел 15).
// Загрузка повторяет форму списка плитками, а не крутит абстрактный спиннер
export const ScreenState = ({ state, title, description, action, icon, rows = 4, className }: ScreenStateProps) => {
  if (state === 'loading') {
    return (
      <div
        className={cn('flex flex-col gap-2', className)}
        aria-busy='true'
        aria-label='Загрузка'
      >
        {Array.from({ length: rows }, (_, i) => (
          <SkeletonTile
            key={i}
            className='h-20'
          />
        ))}
      </div>
    )
  }

  if (state === 'empty') {
    return (
      <EmptyState
        title={title ?? DEFAULTS.empty.title}
        description={description ?? DEFAULTS.empty.description}
        action={action}
        className={className}
      />
    )
  }

  return (
    <SoftEmpty
      tone='error'
      icon={icon ?? DEFAULTS.error.icon}
      title={title ?? DEFAULTS.error.title}
      description={description ?? DEFAULTS.error.description}
      action={action}
      className={className}
    />
  )
}
