import type { Variants } from 'motion/react'

// Движение из бренда (packages/brand/tokens.json): резкий вход, короткий выход
const ENTER = [0.2, 0, 0, 1] as const
const EXIT = [0.4, 0, 1, 1] as const

/** Шаг целиком: вперёд въезжает справа, назад — слева; блоки внутри входят по очереди */
export const STEP_VARIANTS: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 40 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.3, ease: ENTER, staggerChildren: 0.07, delayChildren: 0.05 } },
  exit: (dir: number) => ({ opacity: 0, x: dir * -40, transition: { duration: 0.15, ease: EXIT } }),
}

export const ITEM_VARIANTS: Variants = {
  enter: { opacity: 0, y: 18 },
  center: { opacity: 1, y: 0, transition: { duration: 0.3, ease: ENTER } },
}

/** Фирменный «удар» — только на цифрах */
export const PUNCH = { duration: 0.3, ease: [0.34, 1.56, 0.64, 1] } as const
