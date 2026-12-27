import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Text } from './Typography'

const STATE = {
  off: 'bg-sb-ink/6 text-sb-ink/60',
  half: 'bg-sb-tint text-sb-blue',
  on: 'bg-sb-ink text-sb-paper',
} as const

type CycleTileProps = {
  label: string
  /** Подпись состояния второй строкой */
  caption?: string
  state: keyof typeof STATE
  onClick: () => void
  'aria-label': string
  className?: string
}

// Плитка с тремя состояниями по кругу: «нет», «частично», «да»
export const CycleTile = ({ label, caption, state, onClick, className, ...props }: CycleTileProps) => (
  <button
    type='button'
    className={cn(
      'rounded-inner flex min-h-12 min-w-0 flex-col items-start justify-center px-3 py-2 text-left select-none',
      'transition-[background-color,color,scale] active:scale-[0.98] motion-reduce:transition-none',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
      STATE[state],
      className,
    )}
    onClick={() => {
      haptic.select()
      onClick()
    }}
    {...props}
  >
    <Text
      as='span'
      size='sm'
      className='max-w-full font-medium wrap-break-word'
    >
      {label}
    </Text>
    {caption && (
      <Text
        as='span'
        size='2xs'
        className='opacity-70'
      >
        {caption}
      </Text>
    )}
  </button>
)
