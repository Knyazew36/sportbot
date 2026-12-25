import { cn } from '@/shared/lib/utils'

type SparklineProps = {
  values: number[]
  /**
   * Общая шкала для строк списка: изменение от первой точки в пределах ±RELATIVE_SPAN. Без неё каждый ряд
   * растянут на всю высоту, и +2,5 кг выглядят так же круто, как +30
   */
  relative?: boolean
  className?: string
}

/** Потолок общей шкалы: изменение на четверть от первой точки — уже край графика */
const RELATIVE_SPAN = 0.25

// Мини-график в строку списка: только форма ряда, без осей; точка — последнее значение. Цвет — от текста (text-*)
export const Sparkline = ({ values, relative, className }: SparklineProps) => {
  if (values.length < 2) return null
  const first = values[0]!
  const min = Math.min(...values)
  const range = Math.max(...values) - min
  const y = (v: number) => {
    if (relative && first > 0) {
      const change = Math.max(-RELATIVE_SPAN, Math.min(RELATIVE_SPAN, v / first - 1))
      return 10 - (change / RELATIVE_SPAN) * 8
    }
    // Ряд без изменений — по центру: прижатая к низу линия читается как спад
    return range ? 18 - ((v - min) / range) * 16 : 10
  }
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 94},${y(v)}`).join(' ')

  return (
    <svg
      viewBox='0 0 100 20'
      preserveAspectRatio='none'
      aria-hidden
      className={cn('h-5 w-14 overflow-visible', className)}
    >
      <polyline
        points={points}
        fill='none'
        stroke='currentColor'
        strokeWidth='1.5'
        strokeLinejoin='round'
        vectorEffect='non-scaling-stroke'
      />
      <ellipse
        cx={94}
        cy={y(values.at(-1)!)}
        rx={4.5}
        ry={2.5}
        fill='currentColor'
      />
    </svg>
  )
}
