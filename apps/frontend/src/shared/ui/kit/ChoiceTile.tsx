import { CheckIcon, type LucideIcon } from 'lucide-react'

import { type KeyboardEvent, type ReactNode, useLayoutEffect, useRef } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Text, Title } from './Typography'

const RADIOS = '[role=radio]:not(:disabled)'

type ChoiceGroupProps = {
  'aria-label': string
  columns?: 1 | 2
  /** Плитки ChoiceTile */
  children: ReactNode
  className?: string
}

// Набор вариантов с выбором одного: стрелки переносят фокус и выбор, Tab заходит в набор один раз
export const ChoiceGroup = ({ columns = 1, children, className, ...props }: ChoiceGroupProps) => {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const radios = Array.from(ref.current?.querySelectorAll<HTMLElement>(RADIOS) ?? [])
    const current = radios.find(radio => radio.getAttribute('aria-checked') === 'true') ?? radios[0]
    radios.forEach(radio => (radio.tabIndex = radio === current ? 0 : -1))
  })

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key]
    if (step === undefined) return
    const radios = Array.from(ref.current?.querySelectorAll<HTMLElement>(RADIOS) ?? [])
    const from = radios.indexOf(event.target as HTMLElement)
    if (from < 0) return
    event.preventDefault()
    const next = radios[(from + step + radios.length) % radios.length]!
    next.focus()
    next.click()
  }

  return (
    <div
      ref={ref}
      role='radiogroup'
      data-columns={columns}
      onKeyDown={onKeyDown}
      className={cn('grid gap-2', columns === 2 && 'grid-cols-2', className)}
      {...props}
    >
      {children}
    </div>
  )
}

type ChoiceTileProps = {
  selected: boolean
  onSelect: () => void
  /** Строка или крупное число */
  title: ReactNode
  description?: string
  icon?: LucideIcon
  /** Свой знак слева: буква комплекса, картинка */
  lead?: ReactNode
  trail?: ReactNode
  disabled?: boolean
  className?: string
}

// Вариант ответа или выбора; в ChoiceGroup из двух колонок встаёт столбиком
export const ChoiceTile = ({
  selected,
  onSelect,
  title,
  description,
  icon: Icon,
  lead,
  trail,
  disabled,
  className,
}: ChoiceTileProps) => (
  <button
    type='button'
    role='radio'
    aria-checked={selected}
    disabled={disabled}
    onClick={() => {
      haptic.tap()
      onSelect()
    }}
    className={cn(
      'rounded-tile bg-sb-sheet text-sb-ink relative flex min-h-16 min-w-0 items-center gap-3 border-2 px-4 py-3 text-left select-none',
      'in-data-[columns=2]:flex-col in-data-[columns=2]:items-start in-data-[columns=2]:justify-end',
      'transition-[border-color,scale] active:scale-[0.98] motion-reduce:transition-none',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
      'disabled:pointer-events-none disabled:opacity-40',
      selected ? 'border-sb-ink' : 'border-transparent',
      className,
    )}
  >
    {lead ??
      (Icon && (
        <span className='bg-sb-ink/6 flex size-10 shrink-0 items-center justify-center rounded-full'>
          <Icon
            className='size-4.5'
            aria-hidden
          />
        </span>
      ))}
    <span className='flex min-w-0 flex-1 flex-col gap-1 in-data-[columns=2]:w-full in-data-[columns=2]:flex-none'>
      <Title
        as='span'
        size='sm'
      >
        {title}
      </Title>
      {description && (
        <Text
          as='span'
          size='xs'
          className='text-sb-ink/55'
        >
          {description}
        </Text>
      )}
    </span>
    {trail}
    {/* Место под галочку занято всегда: выбор не сдвигает текст */}
    <span
      aria-hidden
      className={cn(
        'bg-sb-ink text-sb-paper flex size-6 shrink-0 items-center justify-center rounded-full',
        'in-data-[columns=2]:absolute in-data-[columns=2]:top-3 in-data-[columns=2]:right-3',
        !selected && 'invisible',
      )}
    >
      <CheckIcon
        className='size-4'
        strokeWidth={3}
      />
    </span>
  </button>
)
