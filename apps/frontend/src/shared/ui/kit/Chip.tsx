import type { LucideIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { chipClass } from './chip-class'
import { Text } from './Typography'

type ChipProps = {
  /** Задано — чип переключаемый (aria-pressed) */
  selected?: boolean
  onClick?: () => void
  icon?: LucideIcon
  count?: number
  children: ReactNode
  disabled?: boolean
  className?: string
}

// Пилюля-фильтр
export const Chip = ({ selected, onClick, icon: Icon, count, children, disabled, className }: ChipProps) => (
  <button
    type='button'
    aria-pressed={selected}
    disabled={disabled}
    className={cn(chipClass(selected), className)}
    onClick={() => {
      haptic.tap()
      onClick?.()
    }}
  >
    {Icon && (
      <Icon
        className='size-4 shrink-0'
        aria-hidden
      />
    )}
    <Text
      as='span'
      size='xs'
      className='font-medium'
    >
      {children}
    </Text>
    {count !== undefined && (
      <Text
        as='span'
        size='2xs'
        className='tabular-nums opacity-55'
      >
        {count}
      </Text>
    )}
  </button>
)

// Лента чипов, прокручивается вбок. py/-my — чтобы прокрутка не обрезала обводку фокуса
export const ChipRow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn('no-scrollbar px-inset scroll-px-inset -my-1 flex gap-2 overflow-x-auto py-1', className)}>
    {children}
  </div>
)
