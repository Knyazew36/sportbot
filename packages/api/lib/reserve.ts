// Запас повторов: сколько ещё мог сделать в подходе. Спрашиваем один раз на упражнение — на последнем
// плановом подходе; по ответу считается цель на следующую тренировку (lib/strength.ts, nextTarget).
// Три корзины, а не точное число: люди ошибаются в оценке запаса примерно на повтор (Halperin 2022)
export type Reserve = 'NONE' | 'FEW' | 'MANY'

export const RESERVES: Reserve[] = ['NONE', 'FEW', 'MANY']

export const RESERVE_LABEL: Record<Reserve, string> = {
  NONE: 'ни одного',
  FEW: '1–2',
  MANY: '3 и больше',
}

/** Вопрос над вариантами в окне ввода подхода */
export const RESERVE_QUESTION = 'сколько ещё мог сделать?'

/** Справка по кнопке «?» рядом с вопросом */
export const RESERVE_HELP = {
  title: 'Запас повторов',
  lead: 'Сколько повторов ты ещё сделал бы в этом подходе, не ломая технику.',
  points: [
    { answer: RESERVE_LABEL.MANY, effect: 'вес лёгкий — в следующий раз предложим прибавить' },
    { answer: RESERVE_LABEL.FEW, effect: 'нагрузка в самый раз — вес тот же, повтор сверху' },
    { answer: RESERVE_LABEL.NONE, effect: 'на пределе — вес тот же, повтор сверху; не дотянул до плана — сбавим вес' },
  ],
  why: 'Мышцы растут, когда подход заканчивается близко к пределу. По ответу подбираем цель на следующую тренировку, чтобы ты не топтался на лёгком весе и не надрывался на тяжёлом.',
  optional: 'Отвечать не обязательно, точность не нужна — прикинь на глаз. Спрашиваем один раз на упражнение, на последнем подходе.',
  off: 'Выключить вопрос: Профиль → Тренировка.',
} as const

/** Спрашивать ли запас у этого подхода: последний плановый, упражнение с весом на повторы */
export const asksReserve = (
  item: { plannedSets: number; measure: 'REPS' | 'TIME' | 'MINUTES'; bodyweight: boolean; superset: number | null },
  /** Номер подхода, который записывают, с 1 */
  number: number,
  enabled: boolean,
) =>
  enabled &&
  item.measure === 'REPS' &&
  !item.bodyweight &&
  item.superset === null &&
  item.plannedSets > 0 &&
  number === item.plannedSets

/**
 * Запас за упражнение: последний ответ среди подходов; null — не отвечал.
 * Ответ у подхода легче самого тяжёлого (сброс веса в конце) не в счёт: цель считается по тяжёлым
 * подходам, запас лёгкого про них ничего не говорит. Копия правила — server workout/reserve.ts
 */
export const reserveOf = (sets: { weight: number; reserve?: Reserve | null }[]): Reserve | null => {
  const asked = sets.findLast(s => s.reserve)
  if (!asked) return null
  const top = Math.max(...sets.map(s => s.weight))
  return asked.weight === top ? (asked.reserve ?? null) : null
}
