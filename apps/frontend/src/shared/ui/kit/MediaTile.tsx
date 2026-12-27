import { ImageOffIcon, type LucideIcon } from 'lucide-react'

import { type ReactNode, useState } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { Text } from './Typography'

type MediaTileProps = {
  src: string | null
  alt: string
  /** thumb — миниатюра строки, cover — крупная картинка карточки во всю ширину */
  size?: 'thumb' | 'cover'
  /** Соотношение сторон крупной картинки */
  ratio?: 'wide' | 'square'
  /** Знак заглушки */
  icon?: LucideIcon
  /** Подпись заглушки на крупной картинке */
  emptyLabel?: string
  /** Метка в углу крупной картинки */
  badge?: ReactNode
  /** Нажатие по картинке: открыть на весь экран. Без картинки не нажимается */
  onClick?: () => void
  'aria-label'?: string
  className?: string
}

// Картинка в скруглённой плитке; без картинки — тихая заглушка со знаком, а не пустое место
export const MediaTile = ({
  src,
  alt,
  size = 'thumb',
  ratio = 'wide',
  icon: Icon = ImageOffIcon,
  emptyLabel,
  badge,
  onClick,
  className,
  'aria-label': ariaLabel,
}: MediaTileProps) => {
  // Помним битый адрес, а не флаг: новая картинка на том же месте должна показаться
  const [failed, setFailed] = useState<string | null>(null)
  const image = src && src !== failed ? src : null
  const thumb = size === 'thumb'

  const classes = cn(
    'relative block shrink-0 overflow-hidden',
    thumb ? 'rounded-field size-12' : cn('rounded-tile w-full', ratio === 'square' ? 'aspect-square' : 'aspect-[4/3]'),
    // Рисунки справочника сделаны на белом листе — подложка белая и в тёмной теме
    image ? 'bg-white' : 'bg-sb-ink/6 text-sb-ink',
    className,
  )

  const content = (
    <>
      {image ? (
        <img
          src={image}
          alt={alt}
          loading='lazy'
          onError={() => setFailed(image)}
          className='size-full object-cover mix-blend-multiply'
        />
      ) : (
        <span className='flex size-full flex-col items-center justify-center gap-2 px-3 text-center'>
          <span className={cn('flex items-center justify-center rounded-full', !thumb && 'bg-sb-ink/6 size-14')}>
            <Icon
              className={cn('opacity-55', thumb ? 'size-4.5' : 'size-6')}
              aria-hidden
            />
          </span>
          {!thumb && emptyLabel && (
            <Text
              as='span'
              size='xs'
              className='text-sb-ink/55'
            >
              {emptyLabel}
            </Text>
          )}
        </span>
      )}
      {!thumb && badge && <span className='absolute bottom-2 left-2'>{badge}</span>}
    </>
  )

  if (onClick && image) {
    return (
      <button
        type='button'
        aria-label={ariaLabel}
        className={cn(
          classes,
          'transition-transform active:scale-[0.98] motion-reduce:transition-none',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sb-focus,var(--sb-blue))',
        )}
        onClick={() => {
          haptic.tap()
          onClick()
        }}
      >
        {content}
      </button>
    )
  }

  return <span className={classes}>{content}</span>
}
