export const MINUTES_IN_DAY = 1440

/** Границы голода для своего режима: короче 12 часов — обычный ночной перерыв, длиннее 23 — уже не окно в сутках */
export const FAST_MIN_MINUTES = 12 * 60
export const FAST_MAX_MINUTES = 23 * 60
/** Шаг круга настройки */
export const FAST_STEP_MINUTES = 15

export type FastingProtocol = {
  /** Часы голода */
  hours: number
  /** «16:8» */
  label: string
  note: string
}

// Готовые режимы — те, что есть в популярных трекерах и обзорах. 5:2 и «через день» считаются днями,
// а не окном в сутках, поэтому сюда не входят
export const FASTING_PROTOCOLS: FastingProtocol[] = [
  { hours: 14, label: '14:10', note: 'Мягкий вариант: с него проще начать' },
  { hours: 16, label: '16:8', note: 'Самый распространённый режим' },
  { hours: 18, label: '18:6', note: 'Строже: окно еды — 6 часов' },
  { hours: 20, label: '20:4', note: 'Строгий: окно еды — 4 часа' },
  { hours: 23, label: '23:1', note: 'Один приём пищи в день' },
]

export const DEFAULT_FAST_MINUTES = 16 * 60

export const findProtocol = (fastMinutes: number): FastingProtocol | undefined =>
  FASTING_PROTOCOLS.find(p => p.hours * 60 === fastMinutes)
