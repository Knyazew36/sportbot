/** Холст плаката: координаты внутри — как в viewBox */
export const POSTER = { width: 360, height: 330 }

export const ROW_HEIGHT = 66
export const FONT_SIZE = 44

/** Наклон всей пачки строк, градусы */
export const TILT = -9

export type PosterTone = 'solid' | 'ink' | 'outline'

export type PosterRow = { words: string; tone: PosterTone; ms: number; back?: boolean }

// Скорости разные, чтобы строки не складывались в один ровный блок
export const ROWS: PosterRow[] = [
  { words: 'ПРИСЕД • ЖИМ • ТЯГА • ', tone: 'outline', ms: 26000 },
  { words: '+5 КГ • НОВЫЙ РЕКОРД • ', tone: 'solid', ms: 21000, back: true },
  { words: 'ВЫПАДЫ • ПЛАНКА • МАХИ • ', tone: 'ink', ms: 30000 },
  { words: 'ЕЩЁ ОДИН ПОДХОД • ', tone: 'outline', ms: 24000, back: true },
]
