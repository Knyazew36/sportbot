// Как считать вес упражнения — как на сервере (server catalog/weight-mode.ts), с любым инвентарём.
// TOTAL — записан общий вес. PAIR — два одинаковых веса (гантели, гири, блоки кроссовера), в подходе вес одного.
// PER_SIDE — один вес, стороны по очереди, повторы на каждую. Тоннаж у PAIR и PER_SIDE — вдвое
export type WeightMode = 'TOTAL' | 'PAIR' | 'PER_SIDE'

export const WEIGHT_MODE_LABEL: Record<WeightMode, string> = {
  TOTAL: 'Общий',
  PAIR: 'Два веса',
  PER_SIDE: 'По сторонам',
}

/** Пояснение к выбранному варианту в форме упражнения */
export const WEIGHT_MODE_ABOUT: Record<WeightMode, string> = {
  TOTAL: 'Штанга, тренажёр, одна гантель двумя руками. Записываешь вес целиком.',
  PAIR: 'Две гантели, две гири, кроссовер. Записываешь вес на одну руку, в тоннаже он удвоится.',
  PER_SIDE: 'Тяга одной рукой, разгибание одной ноги. Повторы — на каждую сторону, в тоннаже удвоятся.',
}

/** Режим по инвентарю для новой записи: гантели обычно берут парой — как на сервере */
export const weightModeFor = (equipment: string | null): WeightMode => (equipment === 'DUMBBELL' ? 'PAIR' : 'TOTAL')

/** Подпись поля веса */
export const weightLabel = (mode: WeightMode) => (mode === 'PAIR' ? 'вес на руку, кг' : 'вес, кг')

/** Подпись поля повторов */
export const repsLabel = (mode: WeightMode) => (mode === 'PER_SIDE' ? 'раз на сторону' : 'повторы')

/** Подсказка под полями: что вводить. null — путать нечего */
export const weightHint = (mode: WeightMode): string | null => {
  if (mode === 'PER_SIDE') return 'Обе стороны — один подход. Повторы пиши на одну'
  if (mode === 'PAIR') return 'В каждой руке по 10 кг — пиши 10, а не 20'
  return null
}

/** Приставка двух весов: «2×10» */
export const pairPrefix = (mode: WeightMode) => (mode === 'PAIR' ? '2×' : '')

/** Хвост после повторов: «10 на сторону» */
export const sideSuffix = (mode: WeightMode) => (mode === 'PER_SIDE' ? ' на сторону' : '')

/** Поднято за подходы, кг, без округления — как tonnageOf на сервере */
export const loadOf = (mode: WeightMode, sets: { weight: number; reps: number }[]) =>
  (mode === 'TOTAL' ? 1 : 2) * sets.reduce((sum, s) => sum + s.weight * s.reps, 0)

// До этой даты вес двух гантелей могли записывать суммой: таким разово объясняем, что пишем вес одной
const LEGACY_UNTIL = '2027-01-15'
export const WEIGHT_NOTICE_KEY = 'weight-mode-notice'
export const needsWeightNotice = (item: { weightMode: WeightMode; last: { date: string } | null }) =>
  item.weightMode === 'PAIR' && item.last !== null && item.last.date < LEGACY_UNTIL
