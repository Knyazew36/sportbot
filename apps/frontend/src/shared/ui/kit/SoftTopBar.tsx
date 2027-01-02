import { ArrowLeftIcon, type LucideIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { SoftButton, SoftLink } from './SoftButton'
import { Text, Title } from './Typography'

type SoftTopBarProps = {
  title?: ReactNode
  subtitle?: ReactNode
  /** Куда ведёт «Назад»; с ним onBack — действие при уходе */
  backTo?: string
  onBack?: () => void
  /** Знак кнопки «Назад» без backTo: крестик, когда экран закрывают */
  backIcon?: LucideIcon
  action?: ReactNode
  sticky?: boolean
  className?: string
}

// Шапка вложенного экрана: назад, заголовок, одно действие
export const SoftTopBar = ({ title, subtitle, backTo, onBack, backIcon: BackIcon = ArrowLeftIcon, action, sticky, className }: SoftTopBarProps) => (
  <header
    className={cn(
      'px-gutter text-sb-ink flex min-h-14 items-center gap-3 py-1.5',
      // top-(--sb-top-inset) — ниже кнопок Telegram и живой полосы тренировки
      sticky && 'bg-sb-paper/85 backdrop-blur-glass sticky top-(--sb-top-inset) z-20',
      className,
    )}
  >
    {backTo ? (
      <SoftLink
        to={backTo}
        onClick={onBack}
        variant='tonal'
        size='icon'
        aria-label='Назад'
      >
        <ArrowLeftIcon aria-hidden />
      </SoftLink>
    ) : (
      onBack && (
        <SoftButton
          onClick={onBack}
          variant='tonal'
          size='icon'
          aria-label='Назад'
        >
          <BackIcon aria-hidden />
        </SoftButton>
      )
    )}
    <div className='min-w-0 flex-1'>
      {title && (
        <Title
          as='h1'
          size='md'
          className='truncate leading-[1.3]'
        >
          {title}
        </Title>
      )}
      {subtitle && (
        <Text
          size='xs'
          className='text-sb-ink/55 truncate'
        >
          {subtitle}
        </Text>
      )}
    </div>
    {action && <div className='flex shrink-0 items-center gap-2'>{action}</div>}
  </header>
)
