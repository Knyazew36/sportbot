import type { ReactNode } from 'react'

import { Poster } from '@/shared/ui/kit/Typography'

type BlockTitleProps = {
  title: string
  /** Справа: счёт или полоски подходов */
  right?: ReactNode
}

// Шапка блока на экране упражнения: жирная линейка и плакатный заголовок, как у секций на «Сегодня».
// Блок держит линейка, а не рамка: рамок на экране и так хватает у кнопок
export const BlockTitle = ({ title, right }: BlockTitleProps) => (
  <div className='border-foreground flex items-baseline justify-between gap-3 border-t-[3px] pt-2.5'>
    <Poster as='h2'>{title}</Poster>
    {right}
  </div>
)
