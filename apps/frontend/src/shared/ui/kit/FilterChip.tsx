import { ChevronDownIcon, type LucideIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { chipClass } from './chip-class'
import { Text } from './Typography'

type FilterChipProps = {
  /** Название фильтра: «Мышцы» */
  label: string
  /** Выбранное значение: показывается вместо названия, чип становится выбранным */
  value?: string
  onClick: () => void
  icon?: LucideIcon
  disabled?: boolean
  className?: string
}

// Чип, открывающий шторку выбора
export const FilterChip = ({ label, value, onClick, icon: Icon, disabled, className }: FilterChipProps) => (
  <button
    type='button'
    aria-haspopup='dialog'
    aria-label={value ? `${label}: ${value}` : undefined}
    disabled={disabled}
    className={cn(chipClass(Boolean(value)), 'pr-3', className)}
    onClick={() => {
      haptic.tap()
      onClick()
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
      className='max-w-48 truncate font-medium'
    >
      {value || label}
    </Text>
    <ChevronDownIcon
      className='size-4 shrink-0 opacity-55'
      aria-hidden
    />
  </button>
)
