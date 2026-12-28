import type { LucideIcon } from 'lucide-react'
import { matchPath, NavLink, useLocation } from 'react-router'

import { memo, type MouseEvent, type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Text } from './Typography'

type TabBarItem = {
  label: string
  to: string
  icon: LucideIcon
  /** Сколько дел ждёт в разделе; ноль не показываем */
  badge?: number
}

// Геометрия в px: по этим числам считается место пилюли, и увеличенный корневой шрифт не должен их развести.
// INSET и GAP — поле острова и зазор из классов ul
const INSET = 6
const GAP = 4

// Одна длительность и кривая на ширину пунктов, пилюлю и цвет: тогда в каждом кадре пилюля и растущий пункт
// сходятся сами. Разные анимации спорят друг с другом, и пилюля дёргается
const MOTION = 'duration-[360ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none'

const Badge = ({ count }: { count?: number }) =>
  !!count && (
    <span
      aria-label={`ждут: ${count}`}
      className='bg-sb-blue text-sb-paper border-sb-sheet absolute -top-1.5 left-[calc(100%-8px)] z-10 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 px-1 text-[10px] leading-none font-semibold tabular-nums'
    >
      {count > 99 ? '99+' : count}
    </span>
  )

type TabProps = TabBarItem & {
  isActive: boolean
  width: number
  labelWidth: number
  animated: boolean
  onSelect: (to: string) => void
}

const Tab = memo(({ to, label, icon: Icon, badge, isActive, width, labelWidth, animated, onSelect }: TabProps) => {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Открытие в новой вкладке раздел не меняет
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    // selectionChanged в Telegram почти не ощущается, поэтому толчок; по уже открытому разделу — без вибрации
    if (!isActive) haptic.tap()
    onSelect(to)
  }

  return (
    <li className='relative'>
      <NavLink
        to={to}
        onClick={handleClick}
        style={{ width }}
        className={cn(
          'group flex h-[48px] items-center justify-center overflow-visible rounded-full',
          'focus-visible:outline-sb-blue focus-visible:outline-2 focus-visible:outline-offset-2',
          animated && ['transition-[width,color]', MOTION],
          isActive ? 'text-sb-paper' : 'text-sb-ink/55',
        )}
      >
        <span className='relative flex shrink-0 transition-[scale] group-active:scale-90 motion-reduce:transition-none'>
          <Icon
            className='size-[22px]'
            strokeWidth={isActive ? 2.2 : 1.8}
            aria-hidden
          />
          <Badge count={badge} />
        </span>
        {/* Подпись есть у каждого пункта и своей ширины не меняет: её обрезает это окно, растущее вместе с пунктом.
            У свёрнутого окно пустое, и значок стоит по центру */}
        <span
          className={cn('overflow-hidden', animated && ['transition-[width]', MOTION])}
          style={{ width: isActive ? labelWidth : 0 }}
        >
          <span
            data-tab-label
            className={cn(
              'block w-max pl-[6px] whitespace-nowrap',
              animated && 'transition-opacity ease-out motion-reduce:transition-none',
              // Проявляется чуть позже, когда пункт уже раздвинулся; гаснет сразу, пока его не обрезало
              isActive ? 'opacity-100 delay-[60ms] duration-[300ms]' : 'opacity-0 duration-[120ms]',
            )}
          >
            <Text
              as='span'
              size='xs'
              className='font-semibold'
            >
              {label}
            </Text>
          </span>
        </span>
      </NavLink>
    </li>
  )
})

// Натуральные ширины подписей. Первый замер — до отрисовки, поэтому пустой остров не виден. Перемер — когда догружается шрифт и слова меняют ширину
const useLabelWidths = (labels: string) => {
  const ref = useRef<HTMLUListElement>(null)
  const [widths, setWidths] = useState<number[]>([])

  useLayoutEffect(() => {
    const list = ref.current
    if (!list) return
    const nodes = Array.from(list.querySelectorAll<HTMLElement>('[data-tab-label]'))
    const measure = () => {
      const next = nodes.map(node => node.scrollWidth)
      setWidths(prev => (prev.join() === next.join() ? prev : next))
    }

    measure()
    const observer = new ResizeObserver(measure)
    nodes.forEach(node => observer.observe(node))
    void document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [labels])

  return { ref, widths }
}

// Ширина списка без рамки: от неё делится место между пунктами
const useListWidth = (ref: RefObject<HTMLUListElement | null>) => {
  const [width, setWidth] = useState(0)

  useLayoutEffect(() => {
    const list = ref.current
    if (!list) return
    const measure = () => setWidth(list.clientWidth)

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [ref])

  return width
}

// Меню-остров: парит над контентом шириной в его колонку, подпись только у активного раздела.
// Пункты делят ширину поровну, активный шире на свою подпись — остров при переключении не меняется
export const TabBar = ({ items, ariaLabel = 'Разделы' }: { items: TabBarItem[]; ariaLabel?: string }) => {
  const { pathname } = useLocation()
  // Страницы грузятся чанками, и роутер меняет адрес уже после загрузки: пилюля едет сразу по тапу
  const [tapped, setTapped] = useState<string | null>(null)
  const [seenPath, setSeenPath] = useState(pathname)
  if (seenPath !== pathname) {
    setSeenPath(pathname)
    setTapped(null)
  }
  const current = tapped ?? pathname
  // Как у NavLink без end: вложенный путь тоже подсвечивает раздел
  const activeIndex = items.findIndex(item => matchPath({ path: item.to, end: false }, current))
  const select = useCallback((to: string) => setTapped(to), [])

  const { ref, widths } = useLabelWidths(items.map(item => item.label).join())
  const listWidth = useListWidth(ref)
  const measured = widths.length === items.length && listWidth > 0
  // Переходы включаются кадром позже замера, иначе при загрузке меню разъезжается на глазах
  const [animated, setAnimated] = useState(false)
  useEffect(() => {
    if (!measured) return
    const frame = requestAnimationFrame(() => setAnimated(true))
    return () => cancelAnimationFrame(frame)
  }, [measured])

  const labelWidth = widths[activeIndex] ?? 0
  const free = listWidth - 2 * INSET - (items.length - 1) * GAP
  const share = Math.max(0, (free - labelWidth) / items.length)
  const activeWidth = share + labelWidth

  return (
    <nav
      aria-label={ariaLabel}
      className='pointer-events-none sticky bottom-0 z-30 px-gutter pt-2 pb-[max(0.75rem,var(--sb-bottom-inset))]'
    >
      <ul
        ref={ref}
        className='border-sb-ink/10 bg-sb-sheet/85 backdrop-blur-glass pointer-events-auto relative flex w-full items-center gap-[4px] rounded-full border p-[6px]'
      >
        {activeIndex >= 0 && (
          <li
            aria-hidden
            className={cn(
              'bg-sb-ink absolute top-[6px] left-0 h-[48px] rounded-full will-change-[transform,width]',
              animated && ['transition-[transform,width]', MOTION],
            )}
            // Все пункты левее активного свёрнуты, поэтому место — просто номер на шаг
            style={{ transform: `translate3d(${INSET + activeIndex * (share + GAP)}px,0,0)`, width: activeWidth }}
          />
        )}
        {items.map((item, index) => (
          <Tab
            key={item.to}
            {...item}
            isActive={index === activeIndex}
            width={index === activeIndex ? activeWidth : share}
            labelWidth={widths[index] ?? 0}
            animated={animated}
            onSelect={select}
          />
        ))}
      </ul>
    </nav>
  )
}
