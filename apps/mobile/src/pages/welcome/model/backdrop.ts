import { Easing } from 'react-native-reanimated'

export const COLUMNS = 7
export const GAP = 8

/** Полный проход волны, мс: медленно, чтобы движение замечалось только боковым зрением */
export const WAVE_MS = 12000
export const LINEAR = Easing.linear

/** Доля высоты экрана под сетку: ниже начинается заголовок */
const HEIGHT_SHARE = 0.4

export const rowsFor = (screenHeight: number, cell: number) =>
  Math.max(1, Math.floor((screenHeight * HEIGHT_SHARE) / (cell + GAP)))
