import { cn } from '@/shared/lib/utils'

type SegmentBarProps = {
  total: number
  done: number
  className?: string
}

// Больше — сегменты превращаются в точки, полоса читается лучше сплошной
const MAX_SEGMENTS = 12

const TRACK = 'bg-[color-mix(in_oklab,currentColor_15%,transparent)]'

// Ход по шагам цветом текста родителя. Украшение: число «сделано из» должно быть подписано рядом
export const SegmentBar = ({ total, done, className }: SegmentBarProps) => {
  if (total > MAX_SEGMENTS) {
    return (
      <div
        className={cn('h-2 overflow-hidden rounded-full', TRACK, className)}
        aria-hidden
      >
        <div
          className='h-full rounded-full bg-current'
          style={{ width: `${Math.min(100, (done / total) * 100)}%` }}
        />
      </div>
    )
  }

  return (
    <div
      className={cn('flex gap-1.5', className)}
      aria-hidden
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cn('h-2 flex-1 rounded-full', i < done ? 'bg-current' : TRACK)}
        />
      ))}
    </div>
  )
}
