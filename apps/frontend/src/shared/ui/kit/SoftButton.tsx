import type { VariantProps } from 'class-variance-authority'
import { Link } from 'react-router'

import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { softButtonVariants } from './soft-button'

type SoftProps = VariantProps<typeof softButtonVariants>

// Все props и ref уходят в <button>: ConfirmAction клонирует его как триггер и вешает свои обработчики
export const SoftButton = ({ variant, size, className, onClick, ...props }: SoftProps & ComponentProps<'button'>) => (
  <button
    type='button'
    className={cn(softButtonVariants({ variant, size }), className)}
    onClick={event => {
      haptic.tap()
      onClick?.(event)
    }}
    {...props}
  />
)

// Переход с видом второстепенной кнопки
export const SoftLink = ({ variant, size, className, onClick, ...props }: SoftProps & ComponentProps<typeof Link>) => (
  <Link
    className={cn(softButtonVariants({ variant, size }), className)}
    onClick={event => {
      haptic.tap()
      onClick?.(event)
    }}
    {...props}
  />
)
