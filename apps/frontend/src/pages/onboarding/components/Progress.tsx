import { motion } from 'motion/react'

type ProgressProps = {
  total: number
  /** Текущий шаг с нуля */
  current: number
}

// Полоса шагов: пройденный отрезок наливается слева направо
export const Progress = ({ total, current }: ProgressProps) => (
  <div
    className='flex flex-1 gap-1.5'
    role='progressbar'
    aria-valuemin={1}
    aria-valuemax={total}
    aria-valuenow={current + 1}
    aria-label={`Шаг ${current + 1} из ${total}`}
  >
    {Array.from({ length: total }, (_, i) => (
      <span
        key={i}
        className='bg-border h-1.5 flex-1'
      >
        <motion.span
          className='bg-primary block h-full origin-left'
          initial={false}
          animate={{ scaleX: i <= current ? 1 : 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
        />
      </span>
    ))}
  </div>
)
