import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/utils'

import { Text } from './Typography'

type BoxInputProps = ComponentProps<'input'> & { label: string }

// Числовое поле с подписью внутри плитки: вес, повторы, вес тела. Крупная цифра читается на вытянутой руке
export const BoxInput = ({ label, className, ...props }: BoxInputProps) => (
  <label
    className={cn(
      'rounded-field bg-sb-ink/6 text-sb-ink flex min-h-14 min-w-0 flex-col justify-center px-4 py-1.5',
      'outline-(--sb-focus,var(--sb-blue)) focus-within:outline-2 has-[[aria-invalid=true]]:outline-sb-danger has-[[aria-invalid=true]]:outline-2',
      className,
    )}
  >
    <Text
      as='span'
      size='2xs'
      className='text-sb-ink/55 whitespace-nowrap'
    >
      {label}
    </Text>
    {/* Браузер и менеджеры паролей подставляли бы прошлые значения — а число всегда вводится заново */}
    <input
      inputMode='decimal'
      autoComplete='off'
      autoCorrect='off'
      spellCheck={false}
      data-1p-ignore
      data-lpignore='true'
      data-form-type='other'
      className='font-display placeholder:text-sb-ink/20 h-8 w-full bg-transparent text-[28px] leading-none font-bold outline-none'
      {...props}
    />
  </label>
)
