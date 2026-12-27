import type { LucideIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { chipClass } from './chip-class'
import { Text } from './Typography'

type MultiChoiceProps<T extends string | number> = {
  options: { value: T; label: string; icon?: LucideIcon }[]
  value: T[]
  onChange: (value: T[]) => void
  'aria-label': string
  /** Задано — плитки равными колонками, иначе чипы в строку с переносом */
  columns?: number
}

// Выбор нескольких вариантов: дни недели, инвентарь, теги
export const MultiChoice = <T extends string | number>({
  options,
  value,
  onChange,
  'aria-label': ariaLabel,
  columns,
}: MultiChoiceProps<T>) => (
  <div
    role='group'
    aria-label={ariaLabel}
    className={columns ? 'grid gap-2' : 'flex flex-wrap gap-2'}
    style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
  >
    {options.map(({ value: key, label, icon: Icon }) => {
      const selected = value.includes(key)
      return (
        <button
          key={key}
          type='button'
          aria-pressed={selected}
          className={cn(
            chipClass(selected),
            // В колонке длинная подпись переносится, а не распирает сетку
            columns && 'rounded-inner h-auto min-h-11 min-w-0 px-2 py-2 text-center whitespace-normal',
          )}
          onClick={() => {
            haptic.select()
            onChange(selected ? value.filter(item => item !== key) : [...value, key])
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
            size='sm'
            className='min-w-0 font-medium wrap-break-word'
          >
            {label}
          </Text>
        </button>
      )
    })}
  </div>
)
