import type { ComponentProps } from 'react'

import type { SoftButton } from '@/shared/ui/kit/SoftButton'

import type { ButtonProps } from './animate-ui/components/buttons/button'

type SoftVariant = ComponentProps<typeof SoftButton>['variant']

// Кнопки диалога принимают прежние варианты Button: смысл сохраняется, вид — мягкий
const SOFT_VARIANT: Record<NonNullable<ButtonProps['variant']>, SoftVariant> = {
  default: 'primary',
  accent: 'primary',
  share: 'primary',
  ink: 'primary',
  destructive: 'danger',
  success: 'success',
  rest: 'rest',
  warmup: 'warmup',
  gold: 'gold',
  paper: 'paper',
  outline: 'outline',
  alert: 'outline',
  secondary: 'tonal',
  ghost: 'ghost',
  link: 'ghost',
}

export const softActionProps = (variant: ButtonProps['variant'], size: ButtonProps['size']) => ({
  variant: SOFT_VARIANT[variant ?? 'default'],
  size: size === 'sm' || size === 'xs' ? ('sm' as const) : ('lg' as const),
})

// Длинная подпись переносится, а не вылезает за диалог
export const softActionClass = 'h-auto min-h-14 w-full py-2 text-center whitespace-normal'
