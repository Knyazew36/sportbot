import { cn } from '@/shared/lib/utils'

export const chipClass = (selected?: boolean) =>
  cn(
    'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 whitespace-nowrap select-none',
    'transition-[background-color,color,scale] active:scale-[0.98] motion-reduce:transition-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
    'disabled:pointer-events-none disabled:opacity-40',
    selected ? 'bg-sb-ink text-sb-paper' : 'bg-sb-ink/6 text-sb-ink',
  )
