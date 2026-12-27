import type { VariantProps } from 'class-variance-authority'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic, openExternalLink } from '@/shared/miniapp'

import { softButtonVariants } from './soft-button'

type SoftExternalLinkProps = VariantProps<typeof softButtonVariants> & {
  href: string
  children: ReactNode
  className?: string
}

// Внешний адрес с видом второстепенной кнопки: SoftLink — только переходы внутри приложения
export const SoftExternalLink = ({ href, variant, size, className, children }: SoftExternalLinkProps) => (
  <a
    href={href}
    target='_blank'
    rel='noopener noreferrer'
    className={cn(softButtonVariants({ variant, size }), className)}
    onClick={event => {
      haptic.tap()
      // Внутри мессенджера target=_blank ведёт себя по-разному: открываем его средствами, а ссылка — запасной путь
      if (openExternalLink(href)) event.preventDefault()
    }}
  >
    {children}
  </a>
)
