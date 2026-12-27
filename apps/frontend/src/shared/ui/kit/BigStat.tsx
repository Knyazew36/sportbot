import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { Poster, Text, Unit } from './Typography'

type BigStatProps = {
  value: ReactNode
  unit?: string
  /** Что это за число */
  caption?: ReactNode
  /** Вывод или сравнение под подписью */
  children?: ReactNode
  className?: string
}

// Один крупный итог внутри плитки: число, подпись и вывод фразой
export const BigStat = ({ value, unit, caption, children, className }: BigStatProps) => (
  <div className={cn('flex min-w-0 flex-col', className)}>
    <Poster
      size='3xl'
      numeric
      fit
      className='text-sb-ink py-1'
    >
      {value}
      {unit && <Unit>{unit}</Unit>}
    </Poster>
    {caption && (
      <Text
        size='sm'
        className='text-sb-ink/55 mt-2'
      >
        {caption}
      </Text>
    )}
    {children && (
      <Text
        as='div'
        size='sm'
        className='mt-2'
      >
        {children}
      </Text>
    )}
  </div>
)
