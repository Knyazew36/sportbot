// Расчёты силы поверх готовой истории: ориентир объёма, сила относительно веса тела, цель на тренировку.
// Чистые функции без запросов — одинаково работают в вебе и в мобилке
import { isTimed, type Measure } from './measure'
import type { Reserve } from './reserve'

// ── Объём ───────────────────────────────────────────────────────────────────

/** Ориентир для роста мышцы: подходов на мышцу в неделю (обзоры по гипертрофии дают 10–20) */
export const WEEKLY_SETS_MIN = 10
export const WEEKLY_SETS_MAX = 20

export type VolumeZone = 'low' | 'ok' | 'high'

export const volumeZone = (weeklySets: number): VolumeZone =>
  weeklySets < WEEKLY_SETS_MIN ? 'low' : weeklySets > WEEKLY_SETS_MAX ? 'high' : 'ok'

// ── Сила относительно веса тела ─────────────────────────────────────────────

/** Во сколько раз расчётный максимум больше веса тела; null — веса тела нет */
export const relativeStrength = (e1rm: number, bodyWeight: number | null | undefined): number | null =>
  bodyWeight && bodyWeight > 0 && e1rm > 0 ? Math.round((e1rm / bodyWeight) * 100) / 100 : null

// ── Цель на тренировку ──────────────────────────────────────────────────────

/** Шаг прибавки: на лёгких весах 2,5 кг — это скачок, там прибавляют по килограмму */
const stepOf = (weight: number) => (weight < 20 ? 1 : 2.5)

export type NextTarget = {
  weight: number
  reps: number
  /**
   * add-weight — верхняя граница повторов взята во всех подходах, пора прибавить вес;
   * add-weight-easy — до верха не дошёл, но в запасе осталось 3 повтора и больше: вес лёгкий;
   * add-reps — вес тот же, повтор к прошлому разу;
   * hold — прошлый раз был до отказа: тот же вес и те же повторы, закрепить;
   * drop-weight — до отказа и ниже диапазона: вес тяжёл для этого плана;
   * plan — вес задан в плане (вручную или импортом), прогрессию по прошлому разу он перекрывает
   */
  kind: 'add-weight' | 'add-weight-easy' | 'add-reps' | 'hold' | 'drop-weight' | 'plan'
}

/** Почему такая цель: одна строка под значением */
export const TARGET_REASON: Record<NextTarget['kind'], string> = {
  'add-weight': 'в прошлый раз везде верх диапазона — прибавь вес',
  'add-weight-easy': 'в прошлый раз был запас — прибавь вес',
  'add-reps': 'ещё повтор к прошлому разу',
  hold: 'в прошлый раз было на пределе — закрепи',
  'drop-weight': 'тяжело для этого диапазона — сбавь вес',
  plan: 'вес из плана',
}

/** Правило подробно — для шторки «Почему такая цель» */
export const TARGET_ABOUT: Record<NextTarget['kind'], string> = {
  'add-weight':
    'Во всех рабочих подходах прошлого раза взят верх диапазона повторов. Дальше растём весом: прибавка небольшая, повторы начинаем с низа диапазона.',
  'add-weight-easy':
    'До верха диапазона ты не дошёл, но ответил, что мог сделать ещё 3 повтора и больше. Вес лёгкий — прибавляем его сразу, не добирая повторы.',
  'add-reps':
    'Вес тот же, цель — на повтор больше, чем в самом слабом рабочем подходе прошлого раза. Возьмёшь верх диапазона во всех подходах — прибавим вес.',
  hold: 'В прошлый раз подход шёл до предела. Прибавлять рано: повтори тот же результат, чтобы он давался увереннее.',
  'drop-weight':
    'В прошлый раз подход шёл до предела, а повторов вышло меньше нижней границы плана. Вес тяжёл для этого диапазона — сбавь его и набери повторы.',
  plan: 'Вес задан в плане программы. Он важнее расчёта по прошлому разу.',
}

/** Цель меняет вес: о таком стоит сказать заранее — в списке упражнений и в итоге тренировки */
export const WEIGHT_CHANGE: Partial<Record<NextTarget['kind'], string>> = {
  'add-weight': 'прибавь вес',
  'add-weight-easy': 'прибавь вес',
  'drop-weight': 'сбавь вес',
}

const round2 = (value: number) => Math.round(value * 100) / 100

/**
 * Двойная прогрессия с поправкой на запас повторов.
 * Основа: сначала добираем повторы до верха диапазона, потом прибавляем вес и начинаем с низа.
 * Запас (ответ на последнем подходе прошлого раза) уточняет: с большим запасом вес прибавляем сразу,
 * после подхода до отказа — закрепляем, а если отказ пришёл ниже диапазона — сбавляем.
 * Без ответа работает основа. Прибавка повторами и весом дают схожий результат (Plotkin 2022),
 * а близость к отказу важнее самой схемы (Robinson 2024) — поэтому решает запас, а не счёт повторов.
 * Смотрим на подходы с самым тяжёлым весом прошлого раза: разминочные не в счёт.
 * Целевой вес плана важнее расчёта: его поставили осознанно.
 * null — подсказывать нечего: упражнение на время, свой вес или истории нет
 */
export const nextTarget = (
  last: { sets: { weight: number; reps: number }[]; reserve?: Reserve | null } | null | undefined,
  plan: { repsMin: number; repsMax: number; measure: Measure; targetWeight?: number | null },
): NextTarget | null => {
  if (isTimed(plan.measure)) return null
  if (plan.targetWeight) return { weight: plan.targetWeight, reps: plan.repsMin, kind: 'plan' }
  if (!last?.sets.length) return null
  const top = Math.max(...last.sets.map(s => s.weight))
  if (top <= 0) return null
  const working = last.sets.filter(s => s.weight === top)
  const heavier = round2(top + stepOf(top))
  if (working.every(s => s.reps >= plan.repsMax)) return { weight: heavier, reps: plan.repsMin, kind: 'add-weight' }
  const weakest = Math.min(...working.map(s => s.reps))
  if (last.reserve === 'MANY') return { weight: heavier, reps: plan.repsMin, kind: 'add-weight-easy' }
  if (last.reserve === 'NONE') {
    const lighter = round2(top - stepOf(top))
    if (weakest < plan.repsMin && lighter > 0) return { weight: lighter, reps: plan.repsMin, kind: 'drop-weight' }
    return { weight: top, reps: weakest, kind: 'hold' }
  }
  // Не выше верха диапазона: цель «прибавь ещё повтор» не должна выходить за план
  return { weight: top, reps: Math.min(plan.repsMax, weakest + 1), kind: 'add-reps' }
}
