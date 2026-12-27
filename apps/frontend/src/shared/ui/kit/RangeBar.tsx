import { motion } from 'motion/react'

import { cn } from '@/shared/lib/utils'

type RangeBarProps = {
  value: number
  /** Конец шкалы */
  max: number
  /** Ориентир: подсвеченный участок дорожки */
  from: number
  to: number
  /** Задержка заливки — строки списка заполняются по очереди */
  delay?: number
  className?: string
}

// Полоса значения на общей шкале с участком нормы. Украшение: число и вывод словами пишет вызывающий
export const RangeBar = ({ value, max, from, to, delay = 0, className }: RangeBarProps) => {
  const share = (v: number) => `${(Math.min(v, max) / max) * 100}%`
  return (
    <span
      aria-hidden
      className={cn('bg-sb-ink/6 relative block h-3 overflow-hidden rounded-full', className)}
    >
      <span
        className='bg-sb-ink/10 absolute inset-y-0'
        style={{ left: share(from), width: share(to - from) }}
      />
      <motion.span
        className='bg-sb-blue relative block h-full rounded-full'
        initial={{ width: 0 }}
        animate={{ width: share(value) }}
        // Доли подхода дают полоску в пиксель — без минимума она не отличается от пустой дорожки
        style={{ minWidth: value > 0 ? 12 : 0 }}
        transition={{ delay, duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
      />
    </span>
  )
}
