import { ChevronRightIcon, type LucideIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

import { CountDot } from './CountDot'
import { Tile } from './Tile'
import { Text, Title } from './Typography'

type NavTileProps = {
  icon: LucideIcon
  title: string
  summary?: string
  to?: string
  onClick?: () => void
  badge?: number
  /** Состояние, о котором стоит помнить: подсвеченная плитка */
  marked?: boolean
  /** tile — для сетки в две колонки, row — на всю ширину */
  layout?: 'tile' | 'row'
  className?: string
}

// Плитка-переход в раздел: профиль, меню разделов
export const NavTile = ({
  icon: Icon,
  title,
  summary,
  to,
  onClick,
  badge = 0,
  marked,
  layout = 'tile',
  className,
}: NavTileProps) => {
  const row = layout === 'row'
  return (
    <Tile
      tone={marked ? 'accent' : 'sheet'}
      to={to}
      onClick={onClick}
      className={cn(
        'relative flex min-w-0 gap-3',
        row ? 'w-full items-center' : 'min-h-29 flex-col items-start justify-between',
        className,
      )}
    >
      <span
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-full',
          marked ? 'bg-sb-blue text-sb-paper' : 'bg-sb-ink/6 text-sb-ink',
        )}
      >
        <Icon
          className='size-4.5'
          aria-hidden
        />
      </span>
      <span className={cn('flex min-w-0 flex-col gap-1', row ? 'flex-1' : 'w-full')}>
        <Title
          as='span'
          size='sm'
          className='text-sb-ink block'
        >
          {title}
        </Title>
        {summary && (
          <Text
            as='span'
            size='xs'
            className={cn('line-clamp-2', marked ? 'text-sb-blue' : 'text-sb-ink/55')}
          >
            {summary}
          </Text>
        )}
      </span>
      <CountDot
        count={badge}
        className={cn(!row && 'absolute top-4 right-4')}
      />
      {row && (
        <ChevronRightIcon
          className='text-sb-ink/35 size-5 shrink-0'
          aria-hidden
        />
      )}
    </Tile>
  )
}
