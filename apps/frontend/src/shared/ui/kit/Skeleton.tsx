import { cn } from '@/shared/lib/utils'

// Заглушка плитки на время загрузки; высоту и ширину задаёт className
export const SkeletonTile = ({ className }: { className?: string }) => (
  <div
    aria-hidden
    className={cn('rounded-tile bg-sb-ink/6 h-24 animate-pulse motion-reduce:animate-none', className)}
  />
)

const BAR = 'bg-sb-ink/6 rounded-full'

// Строки внутри мягкой плитки — повторяют форму RowGroup, чтобы экран не прыгал, когда придут данные
export const SkeletonRows = ({ rows = 4 }: { rows?: number }) => (
  <div
    className='bg-sb-sheet rounded-tile animate-pulse overflow-hidden motion-reduce:animate-none'
    aria-busy='true'
    aria-label='Загрузка'
  >
    {Array.from({ length: rows }, (_, i) => (
      <div
        key={i}
        className='before:border-sb-ink/8 relative flex min-h-16 items-center gap-3 px-4 py-3 before:absolute before:top-0 before:right-0 before:left-17 before:border-t first:before:hidden'
      >
        <span className={cn(BAR, 'size-10 shrink-0')} />
        <span className='flex flex-1 flex-col gap-2'>
          <span className={cn(BAR, 'h-4 w-2/3')} />
          <span className={cn(BAR, 'h-3 w-1/3')} />
        </span>
      </div>
    ))}
  </div>
)
