import type { LucideIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

// Крупный знак состояния в круге, цвет — от родителя
export const IconBadge = ({ icon: Icon, className }: { icon: LucideIcon; className?: string }) => (
  <span
    className={cn(
      'flex size-14 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,currentColor_10%,transparent)]',
      className,
    )}
    aria-hidden
  >
    <Icon className='size-6' />
  </span>
)
