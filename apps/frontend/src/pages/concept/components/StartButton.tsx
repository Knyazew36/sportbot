import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

type StartButtonProps = {
  children: ReactNode
  /** mint — «делай» (начать), ink — продолжить уже идущее */
  tone?: 'mint' | 'ink'
  className?: string
}

// Главное действие экрана — клавиша со знаком бренда: мятная плитка и треугольник «старт».
// Жёсткая грань снизу — единственная тень на всей главной; при нажатии клавиша уходит в неё
export const StartButton = ({ children, tone = 'mint', className }: StartButtonProps) => (
  <button
    type='button'
    className={cn(
      'flex h-16 w-full items-center gap-3 rounded-[22px] pr-5 pl-2 text-left transition-transform duration-100',
      'shadow-[0_6px_0_#0a0a0a] active:translate-y-1.5 active:shadow-none',
      'focus-visible:outline-2 focus-visible:outline-offset-4',
      tone === 'mint' ? 'bg-mint text-black' : 'bg-[#0a0a0a] text-[#fff8f1] shadow-[0_6px_0_rgb(10_10_10/0.35)]',
      className,
    )}
  >
    <span
      className={cn(
        'flex size-12 shrink-0 items-center justify-center rounded-[16px]',
        tone === 'mint' ? 'bg-[#0a0a0a]' : 'bg-mint',
      )}
    >
      <svg
        viewBox='0 0 24 24'
        className='size-5 translate-x-0.5'
        aria-hidden
      >
        <path
          d='M5 3 L21 12 L5 21 Z'
          fill={tone === 'mint' ? '#d1ffca' : '#0a0a0a'}
        />
      </svg>
    </span>
    <span className='font-grotesk text-[18px] font-bold tracking-[-0.02em]'>{children}</span>
  </button>
)
