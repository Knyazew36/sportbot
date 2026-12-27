import type { LucideIcon } from 'lucide-react'

import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Poster, Text, Unit } from './Typography'

// --sb-focus: синяя обводка на синей или чернильной карточке не видна, поэтому цвет фокуса задаёт тон
const TONE = {
  plan: 'bg-sb-blue text-sb-paper [--sb-focus:var(--sb-paper)]',
  work: 'bg-mint text-black [--sb-focus:#0a0a0a]',
  done: 'bg-sb-ink text-sb-paper [--sb-focus:var(--sb-paper)]',
  calm: 'bg-sb-sheet text-sb-ink [--sb-focus:var(--sb-blue)]',
} as const

type HeroCardProps = Omit<ComponentProps<'section'>, 'color'> & { tone: keyof typeof TONE }

// Карточка дня. Цвет — это состояние дня: синий «по плану», мятный «идёт» (как state.work в бренде),
// чернила «закрыто», бумага — спокойные состояния
export const HeroCard = ({ tone, className, ...props }: HeroCardProps) => (
  <section
    className={cn(
      'animate-in fade-in slide-in-from-bottom-3 rounded-hero flex flex-col gap-5 p-5 duration-300 motion-reduce:animate-none',
      TONE[tone],
      className,
    )}
    {...props}
  />
)

// Подпись-пилюля на карточке: очередь, «3 из 6»
export const HeroChip = ({ children, className }: { children: ReactNode; className?: string }) => (
  <Text
    as='span'
    size='xs'
    className={cn('rounded-full bg-[color-mix(in_oklab,currentColor_15%,transparent)] px-3 py-1.5 font-medium', className)}
  >
    {children}
  </Text>
)

type HeroIconButtonProps = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & {
  icon: LucideIcon
  'aria-label': string
}

// Редкое действие в углу карточки: заметно, но не спорит с главной клавишей
export const HeroIconButton = ({ icon: Icon, className, onClick, ...props }: HeroIconButtonProps) => (
  <button
    type='button'
    className={cn(
      'flex size-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,currentColor_15%,transparent)]',
      'transition-transform active:scale-95 disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
      className,
    )}
    onClick={event => {
      haptic.tap()
      onClick?.(event)
    }}
    {...props}
  >
    <Icon
      className='size-4.5'
      aria-hidden
    />
  </button>
)

// Ряд цифр итога на карточке, колонки поровну
export const HeroStats = ({ children, className }: { children: ReactNode; className?: string }) => (
  <dl className={cn('grid auto-cols-fr grid-flow-col gap-2', className)}>{children}</dl>
)

type HeroStatProps = { value: ReactNode; unit?: string; label: string; className?: string }

// Одна цифра итога: крупно значение, под ним подпись (в DOM подпись первой — так требует dl)
export const HeroStat = ({ value, unit, label, className }: HeroStatProps) => (
  <div
    className={cn(
      'flex min-w-0 flex-col-reverse justify-end gap-2 rounded-inner bg-[color-mix(in_oklab,currentColor_10%,transparent)] px-3 py-3',
      className,
    )}
  >
    <Text
      as='dt'
      size='2xs'
      className='opacity-60'
    >
      {label}
    </Text>
    <Poster
      as='dd'
      size='md'
      numeric
      className='whitespace-nowrap'
    >
      {value}
      {unit && <Unit>{unit}</Unit>}
    </Poster>
  </div>
)

// Факты о тренировке строкой с иконками: читаются взглядом, без таблицы
export const HeroFacts = ({ items, className }: { items: { icon: LucideIcon; text: string }[]; className?: string }) => (
  <ul className={cn('flex flex-wrap gap-x-4 gap-y-2', className)}>
    {items.map(item => (
      <li
        key={item.text}
        className='flex items-center gap-1.5'
      >
        <item.icon
          className='size-4 opacity-70'
          aria-hidden
        />
        <Text
          as='span'
          size='sm'
          className='font-medium'
        >
          {item.text}
        </Text>
      </li>
    ))}
  </ul>
)
