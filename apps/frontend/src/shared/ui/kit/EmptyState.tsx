import type { ReactNode } from 'react'

import { SoftEmpty } from './SoftEmpty'

type EmptyStateProps = {
  /** Не показывается: капс-надписей в мягкой системе нет. Оставлен ради вызывающих */
  eyebrow?: string
  title: string
  description?: ReactNode
  /** Кнопки одного размера: встают столбиком во всю ширину, главная — первой */
  action?: ReactNode
  className?: string
}

// Единый вид пустоты — тот же, что у SoftEmpty
export const EmptyState = ({ title, description, action, className }: EmptyStateProps) => (
  <SoftEmpty
    title={title}
    description={description}
    action={action}
    className={className}
  />
)
