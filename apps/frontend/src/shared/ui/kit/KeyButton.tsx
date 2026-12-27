import { type LucideIcon, PlayIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'

import { keyButtonClass, keyCapClass, type KeySize, type KeyTone } from './key-button'
import { Title } from './Typography'

type KeyProps = {
  tone?: KeyTone
  /** xl — экран тренировки: цель под большой палец */
  size?: KeySize
  icon?: LucideIcon
  children: ReactNode
}

// Плитка-знак слева и подпись: общее для кнопки и ссылки
const KeyFace = ({ tone = 'mint', size = 'lg', icon: Icon = PlayIcon, children }: KeyProps) => (
  <>
    <span
      className={cn(
        'rounded-key-cap flex shrink-0 items-center justify-center',
        size === 'xl' ? 'size-14' : 'size-12',
        keyCapClass[tone],
      )}
    >
      {/* «Старт» залитый, как в логотипе; остальные иконки — обычным контуром */}
      {Icon === PlayIcon ? (
        <PlayIcon
          className='size-5 translate-x-0.5 fill-current'
          strokeWidth={0}
          aria-hidden
        />
      ) : (
        <Icon
          className='size-5'
          aria-hidden
        />
      )}
    </span>
    <Title
      as='span'
      size={size === 'xl' ? 'lg' : 'md'}
      className='min-w-0'
    >
      {children}
    </Title>
  </>
)

// Главная клавиша экрана — одна на экран: жёсткая грань снизу, при нажатии клавиша уходит в неё
export const KeyButton = ({ tone, size, icon, children, className, onClick, ...props }: KeyProps & ComponentProps<'button'>) => (
  <button
    type='button'
    className={cn(keyButtonClass({ tone, size }), className)}
    onClick={event => {
      haptic.tap()
      onClick?.(event)
    }}
    {...props}
  >
    <KeyFace
      tone={tone}
      size={size}
      icon={icon}
    >
      {children}
    </KeyFace>
  </button>
)

// Та же клавиша, когда главное действие — переход
export const KeyLink = ({ tone, size, icon, children, className, onClick, ...props }: KeyProps & ComponentProps<typeof Link>) => (
  <Link
    className={cn(keyButtonClass({ tone, size }), className)}
    onClick={event => {
      haptic.tap()
      onClick?.(event)
    }}
    {...props}
  >
    <KeyFace
      tone={tone}
      size={size}
      icon={icon}
    >
      {children}
    </KeyFace>
  </Link>
)
