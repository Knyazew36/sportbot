import { cn } from '@/shared/lib/utils'

export type KeyTone = 'mint' | 'blue' | 'contrast' | 'ink' | 'rest' | 'warmup'
export type KeySize = 'lg' | 'xl' | 'xxl'

const TONE: Record<KeyTone, string> = {
  mint: 'bg-mint text-black',
  /** Действие «по плану»: начать подход, записать — там, где главная кнопка всегда была синей */
  blue: 'bg-sb-blue text-sb-paper',
  /** Переход дальше на бумаге экрана: чернильная клавиша в тёмной теме сливалась бы с фоном */
  contrast: 'bg-sb-ink text-sb-paper',
  ink: 'bg-[#0a0a0a] text-[#fff8f1]',
  rest: 'bg-(--sb-rest) text-black',
  warmup: 'bg-(--sb-warmup) text-black',
}

/** Грань снизу у объёмной клавиши */
const EDGE: Record<KeyTone, string> = {
  mint: 'shadow-key',
  blue: 'shadow-key',
  contrast: 'shadow-[0_6px_0_var(--sb-blue)]',
  ink: 'shadow-key-soft',
  rest: 'shadow-key',
  warmup: 'shadow-key',
}

/** Плитка-знак: чернильная на цветной клавише, мятная на чернильной */
export const keyCapClass: Record<KeyTone, string> = {
  mint: 'text-mint bg-[#0a0a0a]',
  blue: 'bg-[#0a0a0a] text-[#fff8f1]',
  contrast: 'bg-sb-paper text-sb-ink',
  ink: 'bg-mint text-[#0a0a0a]',
  rest: 'bg-[#0a0a0a] text-(--sb-rest)',
  warmup: 'bg-[#0a0a0a] text-(--sb-warmup)',
}

const HEIGHT: Record<KeySize, string> = { lg: 'h-16', xl: 'h-[72px]', xxl: 'h-24' }

// Цвета намеренно фиксированные (#0a0a0a и заливки состояний): клавиша — знак бренда и одинакова в светлой и тёмной теме.
// flat — плоская клавиша без грани: на тренировке тень читалась как артефакт на цветных фонах
export const keyButtonClass = ({
  tone = 'mint',
  size = 'lg',
  flat = false,
}: { tone?: KeyTone; size?: KeySize; flat?: boolean } = {}) =>
  cn(
    'rounded-key flex w-full items-center gap-3 pr-5 pl-2 text-left select-none',
    HEIGHT[size],
    'duration-100 motion-reduce:transition-none',
    flat
      ? 'transition-[scale,filter] active:scale-[0.98] active:brightness-90'
      : // mb-1.5 держит место под грань, иначе она налезает на соседний блок
        cn('mb-1.5 transition-[translate,box-shadow] active:translate-y-1.5 active:shadow-none', EDGE[tone]),
    'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--sb-focus,var(--sb-blue))',
    'disabled:pointer-events-none disabled:opacity-40',
    TONE[tone],
  )
