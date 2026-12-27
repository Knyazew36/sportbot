import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { Title } from './Typography'

type SheetSectionProps = {
  title?: string
  children: ReactNode
  className?: string
}

// Блок внутри шторки: поле по краям то же, что у SheetHeader и SheetFooter, поэтому своей обёртки не нужно
export const SheetSection = ({ title, children, className }: SheetSectionProps) => (
  <section className={cn('px-gutter text-sb-ink flex min-w-0 flex-col gap-3 py-2', className)}>
    {title && (
      <Title
        as='h3'
        size='md'
        className='px-1'
      >
        {title}
      </Title>
    )}
    {children}
  </section>
)
