import { ChevronRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Text } from './Typography'

// Тихая подпись-переход по центру: сводка, из которой можно провалиться в подробности
export const CaptionLink = ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => (
  <Link
    to={to}
    className={cn(
      'text-sb-ink/55 flex items-center justify-center gap-1 self-center py-1',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
      className,
    )}
    onClick={haptic.tap}
  >
    <Text
      as='span'
      size='xs'
    >
      {children}
    </Text>
    <ChevronRightIcon
      className='size-3.5 shrink-0'
      aria-hidden
    />
  </Link>
)
