import type { LucideIcon } from 'lucide-react'

import { type KeyboardEvent, useEffect, useRef } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Text } from './Typography'
import { SLIDE_MOTION, useSlidingIndicator } from './use-sliding-indicator'

type SoftTabsProps<T extends string> = {
  options: readonly { value: T; label: string; icon?: LucideIcon; count?: number }[]
  value: T
  onValueChange: (value: T) => void
  /** Растянуть на всю ширину равными долями */
  stretch?: boolean
  size?: 'md' | 'sm'
  ariaLabel?: string
  className?: string
}

// Вкладки разделов и выбор одного из нескольких: выбранное отмечает скользящая пилюля
export const SoftTabs = <T extends string>({
  options,
  value,
  onValueChange,
  stretch,
  size = 'md',
  ariaLabel,
  className,
}: SoftTabsProps<T>) => {
  const activeIndex = options.findIndex(option => option.value === value)
  const { ref, box, animated } = useSlidingIndicator<HTMLDivElement>(
    activeIndex,
    options.map(o => `${o.value}:${o.label}:${o.count ?? ''}`).join('|'),
  )
  const scroller = useRef<HTMLDivElement>(null)
  const scrolled = useRef(false)

  // Двигаем только свою ленту: scrollIntoView прокрутил бы и страницу
  useEffect(() => {
    const view = scroller.current
    if (!view || !box) return
    const left = box.x - 24
    const right = box.x + box.width + 24
    const target = left < view.scrollLeft ? left : right > view.scrollLeft + view.clientWidth ? right - view.clientWidth : null
    if (target !== null) {
      const still = !scrolled.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches
      view.scrollTo({ left: target, behavior: still ? 'auto' : 'smooth' })
    }
    scrolled.current = true
  }, [box?.x, box?.width])

  const select = (next: T) => {
    if (next !== value) onValueChange(next)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = options.length - 1
    const from = Math.max(activeIndex, 0)
    const to = {
      ArrowLeft: from === 0 ? last : from - 1,
      ArrowRight: from === last ? 0 : from + 1,
      Home: 0,
      End: last,
    }[event.key]
    if (to === undefined) return
    event.preventDefault()
    ref.current?.querySelectorAll<HTMLElement>('[data-slide-item]')[to]?.focus({ preventScroll: true })
    haptic.tap()
    select(options[to]!.value)
  }

  return (
    <div className={cn('bg-sb-ink/6 max-w-full min-w-0 rounded-full p-1', stretch ? 'w-full' : 'w-fit', className)}>
      <div
        ref={scroller}
        className='no-scrollbar overflow-x-auto rounded-full'
      >
        <div
          ref={ref}
          role='tablist'
          aria-label={ariaLabel}
          onKeyDown={onKeyDown}
          // Доли равные, пока подписи влезают; длинная берёт своё, а не распирает все остальные
          className={cn(
            'relative',
            stretch ? 'grid w-full grid-flow-col auto-cols-[minmax(max-content,1fr)]' : 'flex w-max min-w-full',
          )}
        >
          {box && (
            <span
              aria-hidden
              className={cn(
                // В тёмной теме бумага плитки темнее дорожки, поэтому пилюля там высветляется чернилами
                'bg-sb-sheet dark:bg-sb-ink/15 absolute inset-y-0 left-0 rounded-full will-change-[transform,width]',
                animated && ['transition-[transform,width]', SLIDE_MOTION],
              )}
              style={{ transform: `translate3d(${box.x}px,0,0)`, width: box.width }}
            />
          )}
          {options.map(({ value: key, label, icon: Icon, count }, index) => {
            const active = key === value
            return (
              <button
                key={key}
                type='button'
                role='tab'
                aria-selected={active}
                // Без выбранного значения в порядок табуляции попадает первая вкладка
                tabIndex={index === Math.max(activeIndex, 0) ? 0 : -1}
                data-slide-item
                onClick={() => {
                  if (!active) haptic.tap()
                  select(key)
                }}
                className={cn(
                  'relative flex items-center justify-center gap-1.5 rounded-full whitespace-nowrap select-none',
                  size === 'sm' ? 'h-8 px-3' : 'h-10 px-4',
                  'transition-[color,scale] active:scale-[0.98] motion-reduce:transition-none',
                  // Обводка внутрь: прокручиваемая лента обрезала бы наружную
                  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
                  active ? 'text-sb-ink' : 'text-sb-ink/60',
                )}
              >
                {Icon && (
                  <Icon
                    className='size-4 shrink-0'
                    aria-hidden
                  />
                )}
                <Text
                  as='span'
                  size={size === 'sm' ? 'xs' : 'sm'}
                  className='font-semibold'
                >
                  {label}
                </Text>
                {count !== undefined && (
                  <Text
                    as='span'
                    size='2xs'
                    className='tabular-nums opacity-55'
                  >
                    {count}
                  </Text>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
