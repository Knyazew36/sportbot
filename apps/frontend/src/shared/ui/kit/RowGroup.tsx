import { ChevronRightIcon, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Text, Title } from './Typography'

type RowGroupProps = {
  title?: string
  /** Строки Row */
  children: ReactNode
  className?: string
}

// Список строк в мягкой плитке: настройки, упражнения, друзья — вместо строк между линейками
export const RowGroup = ({ title, children, className }: RowGroupProps) => (
  <section className={cn('flex min-w-0 flex-col gap-2.5', className)}>
    {title && (
      <Title
        as='h2'
        size='md'
        className='px-2'
      >
        {title}
      </Title>
    )}
    <ul className='bg-sb-sheet rounded-tile overflow-hidden'>{children}</ul>
  </section>
)

const ICON_TONE = {
  default: 'bg-sb-ink/6 text-sb-ink',
  danger: 'bg-sb-danger/10 text-sb-danger',
  accent: 'bg-sb-blue text-sb-paper',
  gold: 'bg-sb-gold-tint text-sb-gold',
} as const

type RowProps = {
  title: ReactNode
  /** Вторая строка, приглушённо */
  meta?: ReactNode
  /** Свой знак слева: номер, аватар, миниатюра */
  lead?: ReactNode
  /** Иконка в круге слева, если не задан lead */
  icon?: LucideIcon
  /** Значение, бейдж или свитч справа */
  trail?: ReactNode
  /** Строка-переход */
  to?: string
  /** Строка-кнопка */
  onClick?: () => void
  /** id контрола в trail: нажатие по строке переключает его */
  htmlFor?: string
  /** Шеврон справа. По умолчанию есть у нажимаемой строки без trail */
  chevron?: boolean
  /** accent — состояние, о котором стоит помнить (пауза); gold — «спасибо» звёздами */
  tone?: keyof typeof ICON_TONE
  disabled?: boolean
  /** Строка-кнопка того, что идёт сейчас: для скринридера */
  current?: boolean
  /** Строка-кнопка, раскрывающая список: открыт ли он */
  expanded?: boolean
  /** Дополнительное содержимое под строкой: предупреждения, кнопки */
  children?: ReactNode
  className?: string
}

// Растянутая на всю строку зона нажатия: действие — только заголовок, поэтому кнопки в trail и children остаются
// отдельными целями
const OVERLAY =
  'text-left outline-none after:absolute after:inset-0 focus-visible:after:rounded-inner focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-(--sb-focus,var(--sb-blue))'

// Поверх зоны нажатия лежат только сами контролы: по значению и подписи строка нажимается как обычно
const ABOVE =
  'pointer-events-none relative z-10 [&_:is(a,button,input,select,textarea,label)]:pointer-events-auto'

// Строка внутри RowGroup
export const Row = ({
  title,
  meta,
  lead,
  icon: Icon,
  trail,
  to,
  onClick,
  htmlFor,
  chevron,
  tone = 'default',
  disabled,
  current,
  expanded,
  children,
  className,
}: RowProps) => {
  const pressable = Boolean(to || onClick || htmlFor) && !disabled
  const showChevron = chevron ?? (Boolean(to || onClick) && trail === undefined)
  const hasLead = Boolean(lead != null || Icon)
  const handleClick = () => {
    haptic.tap()
    onClick?.()
  }

  const name =
    to && !disabled ? (
      <Link
        to={to}
        className={OVERLAY}
        onClick={handleClick}
        data-row-action
      >
        {title}
      </Link>
    ) : htmlFor ? (
      <label
        htmlFor={htmlFor}
        className={OVERLAY}
        data-row-action
      >
        {title}
      </label>
    ) : to || onClick ? (
      <button
        type='button'
        className={OVERLAY}
        disabled={disabled}
        aria-current={current ? 'step' : undefined}
        aria-expanded={expanded}
        onClick={handleClick}
        data-row-action
      >
        {title}
      </button>
    ) : (
      title
    )

  return (
    <li
      className={cn(
        'before:border-sb-ink/8 relative flex min-h-14 items-center gap-3 px-4 py-3 before:absolute before:top-0 before:right-0 before:border-t first:before:hidden',
        hasLead ? 'before:left-17' : 'before:left-4',
        pressable &&
          'transition-transform select-none has-[[data-row-action]:active]:scale-[0.98] motion-reduce:transition-none',
        disabled && 'opacity-40',
        className,
      )}
    >
      {hasLead && (
        <span className='flex min-h-10 min-w-10 shrink-0 items-center justify-center'>
          {lead ??
            (Icon && (
              <span
                className={cn(
                  'flex size-10 items-center justify-center rounded-full',
                  ICON_TONE[tone],
                )}
              >
                <Icon
                  className='size-4.5'
                  aria-hidden
                />
              </span>
            ))}
        </span>
      )}
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <Text
          as='div'
          size='lg'
          className={cn('font-medium wrap-break-word', tone === 'danger' ? 'text-sb-danger' : 'text-sb-ink')}
        >
          {name}
        </Text>
        {meta && (
          <Text
            as='div'
            size='xs'
            className={tone === 'accent' ? 'text-sb-blue' : 'text-sb-ink/55'}
          >
            {meta}
          </Text>
        )}
        {children && <div className={cn(ABOVE, 'mt-1')}>{children}</div>}
      </div>
      {trail != null && (
        <Text
          as='div'
          size='sm'
          className={cn(ABOVE, 'text-sb-ink/55 flex shrink-0 items-center gap-2')}
        >
          {trail}
        </Text>
      )}
      {showChevron && (
        <ChevronRightIcon
          className='text-sb-ink/35 size-5 shrink-0'
          aria-hidden
        />
      )}
    </li>
  )
}
