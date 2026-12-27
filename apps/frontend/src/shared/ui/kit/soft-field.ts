import { createContext } from 'react'

import { cn } from '@/shared/lib/utils'

/** Связь поля с подписью и подсказкой из SoftFieldBox */
export const SoftFieldContext = createContext<{ id?: string; describedBy?: string; invalid?: boolean }>({})

// Кегль поля — 16px: меньше iOS увеличивает страницу при фокусе
export const softFieldClass = cn(
  'rounded-field bg-sb-ink/6 text-sb-ink w-full min-w-0',
  'outline-(--sb-focus,var(--sb-blue)) has-[:disabled]:opacity-40',
)

export const softControlClass =
  'font-grotesk placeholder:text-sb-ink/35 min-w-0 bg-transparent px-4 text-[16px] tracking-[-0.02em] outline-none disabled:cursor-not-allowed'
