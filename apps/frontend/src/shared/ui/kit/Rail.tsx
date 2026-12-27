import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/utils'

// Лента листается пальцем и не растягивает экран списком.
// py-1/-my-1: прокручиваемый блок обрезает обводку фокуса у плиток
export const Rail = ({ className, ...props }: ComponentProps<'ol'>) => (
  <ol
    className={cn('no-scrollbar -my-1 flex snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto px-5 py-1', className)}
    {...props}
  />
)

// Карточка ленты: ширину задаёт className, вложенная плитка тянется на всю высоту
export const RailItem = ({ className, ...props }: ComponentProps<'li'>) => (
  <li
    className={cn('flex shrink-0 snap-start flex-col [&>*]:flex-1', className)}
    {...props}
  />
)
