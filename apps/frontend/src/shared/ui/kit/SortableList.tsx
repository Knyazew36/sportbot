import { ChevronRightIcon, GripVerticalIcon } from 'lucide-react'
import { Reorder, useDragControls } from 'motion/react'
import { Link } from 'react-router'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Text } from './Typography'

type SortableGroupProps<T> = {
  values: T[]
  onReorder: (values: T[]) => void
  /** Список внутри SortableItem: обводка вместо своей плитки */
  nested?: boolean
  children: ReactNode
  className?: string
}

// Плитка со строками, которые переставляют за ручку. Без overflow-hidden: тень поднятой строки обрезалась бы,
// поэтому углы скругляют крайние строки
export const SortableGroup = <T,>({ values, onReorder, nested, children, className }: SortableGroupProps<T>) => (
  <Reorder.Group
    as='ul'
    axis='y'
    values={values}
    onReorder={onReorder}
    className={cn('rounded-tile', nested ? 'border-sb-ink/15 border-[1.5px]' : 'bg-sb-sheet', className)}
  >
    {children}
  </Reorder.Group>
)

type SortableItemProps<T> = {
  value: T
  /** Строку отпустили после перетаскивания */
  onDrop: () => void
  /** Подпись ручки для скринридера */
  handleLabel: string
  children: ReactNode
  /** Во всю ширину под строкой с ручкой: например, вложенный список */
  below?: ReactNode
  className?: string
}

// Элемент SortableGroup: ручка слева и своё содержимое. Тянется только за ручку — иначе прокрутка
// пальцем хватала бы строки
export const SortableItem = <T,>({ value, onDrop, handleLabel, children, below, className }: SortableItemProps<T>) => {
  const drag = useDragControls()
  return (
    <Reorder.Item
      value={value}
      dragListener={false}
      dragControls={drag}
      onDragEnd={onDrop}
      className={cn(
        'bg-sb-sheet border-sb-ink/8 first:rounded-t-tile last:rounded-b-tile relative min-w-0 border-t first:border-t-0',
        className,
      )}
      whileDrag={{ scale: 1.02, boxShadow: '0 10px 28px rgb(0 0 0 / 0.22)', borderRadius: 18 }}
    >
      <div className='flex min-w-0 items-stretch'>
        <button
          type='button'
          className='text-sb-ink/35 flex min-h-16 w-11 shrink-0 touch-none items-center justify-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))'
          onPointerDown={event => {
            haptic.tap()
            drag.start(event)
          }}
          aria-label={handleLabel}
        >
          <GripVerticalIcon
            className='size-5'
            aria-hidden
          />
        </button>
        <div className='min-w-0 flex-1'>{children}</div>
      </div>
      {below}
    </Reorder.Item>
  )
}

type SortableRowProps<T> = Omit<SortableItemProps<T>, 'children'> & {
  title: ReactNode
  meta?: ReactNode
  /** Знак перед названием: буква комплекса, номер */
  lead?: ReactNode
  /** Значение справа */
  trail?: ReactNode
  /** Строка-переход */
  to?: string
  /** Строка-кнопка */
  onClick?: () => void
}

const PRESS =
  'flex min-h-16 w-full min-w-0 items-center gap-3 py-3 pr-4 text-left transition-transform select-none active:scale-[0.98] motion-reduce:transition-none focus-visible:rounded-inner focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))'

// Обычная строка перетаскиваемого списка: выглядит как Row, нажимается целиком
export const SortableRow = <T,>({ title, meta, lead, trail, to, onClick, ...item }: SortableRowProps<T>) => {
  const content = (
    <>
      {lead != null && <span className='flex min-w-7 shrink-0 justify-center'>{lead}</span>}
      <span className='flex min-w-0 flex-1 flex-col gap-1'>
        <Text
          as='span'
          size='lg'
          className='text-sb-ink font-medium wrap-break-word'
        >
          {title}
        </Text>
        {meta && (
          <Text
            as='span'
            size='xs'
            className='text-sb-ink/55'
          >
            {meta}
          </Text>
        )}
      </span>
      {trail}
      {to && (
        <ChevronRightIcon
          className='text-sb-ink/35 size-5 shrink-0'
          aria-hidden
        />
      )}
    </>
  )

  return (
    <SortableItem {...item}>
      {to ? (
        <Link
          to={to}
          className={PRESS}
          onClick={() => haptic.tap()}
        >
          {content}
        </Link>
      ) : (
        <button
          type='button'
          className={PRESS}
          onClick={() => {
            haptic.tap()
            onClick?.()
          }}
        >
          {content}
        </button>
      )}
    </SortableItem>
  )
}
