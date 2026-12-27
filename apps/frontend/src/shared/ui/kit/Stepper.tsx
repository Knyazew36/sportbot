import { MinusIcon, PlusIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

import { SoftButton } from './SoftButton'
import { Poster, Unit } from './Typography'

type StepperProps = {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  'aria-label': string
  size?: 'md' | 'lg'
  disabled?: boolean
}

// Число с шагом: круглые тихие кнопки по бокам, значение крупно по центру
export const Stepper = ({
  value,
  onChange,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  unit,
  'aria-label': ariaLabel,
  size = 'md',
  disabled,
}: StepperProps) => {
  // Округление гасит хвосты дробного шага: 0.1 + 0.2 не должно стать 0.30000000000000004
  const change = (delta: number) => onChange(Math.min(max, Math.max(min, Math.round((value + delta) * 1000) / 1000)))
  const button = size === 'lg' ? 'size-14 [&_svg]:size-6' : undefined

  return (
    <div
      role='group'
      aria-label={ariaLabel}
      className='text-sb-ink flex w-full items-center justify-between gap-3'
    >
      <SoftButton
        variant='tonal'
        size='icon'
        className={button}
        aria-label='Уменьшить'
        disabled={disabled || value <= min}
        onClick={() => change(-step)}
      >
        <MinusIcon aria-hidden />
      </SoftButton>
      <Poster
        as='output'
        numeric
        size={size === 'lg' ? '2xl' : 'lg'}
        aria-live='polite'
        className={cn('min-w-0 text-center', disabled && 'opacity-40')}
      >
        {value}
        {unit && <Unit>{unit}</Unit>}
      </Poster>
      <SoftButton
        variant='tonal'
        size='icon'
        className={button}
        aria-label='Увеличить'
        disabled={disabled || value >= max}
        onClick={() => change(step)}
      >
        <PlusIcon aria-hidden />
      </SoftButton>
    </div>
  )
}
