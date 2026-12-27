import { cn } from '@/shared/lib/utils'

export type KeyTone = 'mint' | 'ink' | 'rest' | 'warmup'
export type KeySize = 'lg' | 'xl'

const TONE: Record<KeyTone, string> = {
  mint: 'bg-mint text-black shadow-key',
  ink: 'bg-[#0a0a0a] text-[#fff8f1] shadow-key-soft',
  rest: 'bg-(--sb-rest) text-black shadow-key',
  warmup: 'bg-(--sb-warmup) text-black shadow-key',
}

/** Плитка-знак: чернильная на цветной клавише, мятная на чернильной */
export const keyCapClass: Record<KeyTone, string> = {
  mint: 'text-mint bg-[#0a0a0a]',
  ink: 'bg-mint text-[#0a0a0a]',
  rest: 'bg-[#0a0a0a] text-(--sb-rest)',
  warmup: 'bg-[#0a0a0a] text-(--sb-warmup)',
}

// Цвета намеренно фиксированные (#0a0a0a и заливки состояний): клавиша — знак бренда и одинакова в светлой и тёмной теме.
// mb-1.5 держит место под грань, иначе она налезает на соседний блок
export const keyButtonClass = ({ tone = 'mint', size = 'lg' }: { tone?: KeyTone; size?: KeySize } = {}) =>
  cn(
    'rounded-key mb-1.5 flex w-full items-center gap-3 pr-5 pl-2 text-left select-none',
    size === 'xl' ? 'h-[72px]' : 'h-16',
    'transition-[translate,box-shadow] duration-100 active:translate-y-1.5 active:shadow-none motion-reduce:transition-none',
    'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--sb-focus,var(--sb-blue))',
    'disabled:pointer-events-none disabled:opacity-40',
    TONE[tone],
  )
