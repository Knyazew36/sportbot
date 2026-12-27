import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { Text } from './Typography'

// Список «подпись — значение» для шторок и сводок
export const FactList = ({ children, className }: { children: ReactNode; className?: string }) => (
  <dl className={cn('divide-sb-ink/8 flex flex-col divide-y', className)}>{children}</dl>
)

type FactRowProps = {
  label: string
  value: ReactNode
  /** Пояснение под подписью */
  hint?: string
  className?: string
}

// Одна пара внутри FactList
export const FactRow = ({ label, value, hint, className }: FactRowProps) => (
  <div className={cn('flex items-baseline justify-between gap-4 py-3', className)}>
    <dt className='flex max-w-[60%] min-w-0 flex-col gap-0.5'>
      <Text
        as='span'
        size='sm'
        className='text-sb-ink/55'
      >
        {label}
      </Text>
      {hint && (
        <Text
          as='span'
          size='2xs'
          className='text-sb-ink/55'
        >
          {hint}
        </Text>
      )}
    </dt>
    <Text
      as='dd'
      size='sm'
      className='text-sb-ink min-w-0 text-right font-medium wrap-break-word tabular-nums'
    >
      {value}
    </Text>
  </div>
)
