import { cn } from '@/shared/lib/utils'

// Полоска на месте строки текста или кнопки. Сама не мерцает — мерцает блок вокруг
export const SkeletonLine = ({ className }: { className?: string }) => (
  <div
    aria-hidden
    className={cn('bg-sb-ink/6 rounded-full', className)}
  />
)
