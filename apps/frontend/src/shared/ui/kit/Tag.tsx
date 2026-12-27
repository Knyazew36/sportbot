import type { LucideIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { Text } from './Typography'

const TONE = {
  neutral: 'bg-sb-ink/6 text-sb-ink',
  accent: 'bg-sb-tint text-sb-blue',
  success: 'bg-mint text-black',
  gold: 'bg-sb-gold-tint text-sb-gold',
  danger: 'bg-sb-danger/10 text-sb-danger',
} as const

type TagProps = {
  tone?: keyof typeof TONE
  icon?: LucideIcon
  children: ReactNode
  className?: string
}

// Мягкий бейдж-тег
export const Tag = ({ tone = 'neutral', icon: Icon, children, className }: TagProps) => (
  <Text
    as='span'
    size='2xs'
    className={cn(
      'inline-flex h-6 w-fit max-w-full shrink-0 items-center gap-1 rounded-full px-2.5 font-medium whitespace-nowrap',
      TONE[tone],
      className,
    )}
  >
    {Icon && (
      <Icon
        className='size-3 shrink-0'
        aria-hidden
      />
    )}
    <span className='truncate'>{children}</span>
  </Text>
)
