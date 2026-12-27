import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { Tile } from './Tile'
import { Poster, Text, Unit } from './Typography'

type StatTile = {
  value: ReactNode
  unit?: string
  label: string
  to?: string
}

type StatTilesProps = {
  items: StatTile[]
  /** По умолчанию три колонки для трёх показателей, иначе две */
  columns?: 2 | 3
  className?: string
}

// Сетка показателей: крупное число и подпись под ним
export const StatTiles = ({ items, columns = items.length === 3 ? 3 : 2, className }: StatTilesProps) => (
  <ul className={cn('grid gap-2', columns === 3 ? 'grid-cols-3' : 'grid-cols-2', className)}>
    {items.map(item => (
      <li
        key={item.label}
        className='flex min-w-0'
      >
        <Tile
          to={item.to}
          className={cn('flex min-w-0 flex-1 flex-col gap-2', columns === 3 && 'px-3')}
        >
          <Poster
            as='span'
            size='xl'
            numeric
            fit
            className='text-sb-ink py-0.5'
          >
            {item.value}
            {item.unit && <Unit>{item.unit}</Unit>}
          </Poster>
          <Text
            as='span'
            size='xs'
            className='text-sb-ink/55 block'
          >
            {item.label}
          </Text>
        </Tile>
      </li>
    ))}
  </ul>
)
