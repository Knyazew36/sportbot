import type { ReactNode } from 'react'

import { Title } from '@/shared/ui/kit/Typography'

type BlockTitleProps = {
  title: string
  /** Справа: счёт или полоски подходов */
  right?: ReactNode
}

// Шапка блока на экране упражнения: заголовок и счёт в одну строку
export const BlockTitle = ({ title, right }: BlockTitleProps) => (
  <div className='flex items-center justify-between gap-3'>
    <Title
      as='h2'
      size='md'
      className='first-letter:uppercase'
    >
      {title}
    </Title>
    {right}
  </div>
)
