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
   * drop-weight — до отказа и ниже диапазона: вес тяжёл для этого плана;
   * plan — вес задан в плане (вручную или импортом), прогрессию по прошлому разу он перекрывает
   */
  kind: 'add-weight' | 'add-weight-easy' | 'add-reps' | 'drop-weight' | 'plan'
}

/**
 * Цель одного подхода. К решению на упражнение (NextTarget) добавляется то, что видно только по ходу тренировки:
 * warmup — подводящий подход, как в прошлый раз;
 * last — расчёта нет (свой вес), тот же подход прошлого раза;
 * repeat — повторить сегодняшний прошлый подход: вес выбран свой, подход сверх плана или истории нет;
 * keep — в прошлом подходе повторов вышло меньше цели: больше не требуем;
 * ease — в прошлом подходе вышло ниже диапазона: вес на этот подход меньше
 */
export type SetTarget = {
  weight: number
  reps: number
  kind: NextTarget['kind'] | 'warmup' | 'last' | 'repeat' | 'keep' | 'ease'
}

/** Почему такая цель: одна строка под значением */
export const TARGET_REASON: Record<SetTarget['kind'], string> = {
  'add-weight': 'в прошлый раз везде верх диапазона — прибавь вес',
  'add-weight-easy': 'в прошлый раз был запас — прибавь вес',
  'add-reps': 'ещё повтор к прошлому разу',
  'drop-weight': 'тяжело для этого диапазона — сбавь вес',
  plan: 'вес из плана',
  warmup: 'подводящий подход — как в прошлый раз',
  last: 'как в прошлый раз',
  repeat: 'как прошлый подход',
  keep: 'в прошлом подходе вышло меньше — держи столько же',
  ease: 'вышло ниже диапазона — сбавь вес',
}

/** Правило подробно — для шторки «Почему такая цель» */
export const TARGET_ABOUT: Record<SetTarget['kind'], string> = {
  warmup:
    'В прошлый раз до рабочего веса ты шёл через более лёгкие подходы. Повтори их так же: прогрессию считаем только по рабочим подходам.',
  last: 'Расчёта по весу для этого упражнения нет. Ориентир — тот же по счёту подход прошлого раза.',
  repeat:
    'Ориентир — твой прошлый подход сегодня: вес ты выбрал сам, подход идёт сверх плана или сравнить не с чем. Повтори его.',
  keep: 'В прошлом подходе повторов вышло меньше цели. От подхода к подходу повторы обычно падают — больше не требуем, удержи столько же.',
  ease: 'В прошлом подходе повторов вышло меньше нижней границы плана. Сбавь вес на этот подход и набери повторы в диапазоне.',
  'add-weight':
    'Во всех рабочих подходах прошлого раза взят верх диапазона повторов. Дальше растём весом: прибавка небольшая, повторы начинаем с низа диапазона.',
  'add-weight-easy':
    'До верха диапазона ты не дошёл, но ответил, что мог сделать ещё 3 повтора и больше. Вес лёгкий — прибавляем его сразу, не добирая повторы.',
  'add-reps':
    'Вес тот же, цель — на повтор больше, чем в том же по счёту подходе прошлого раза. Возьмёшь верх диапазона во всех подходах — прибавим вес.',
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
 * а если отказ пришёл ниже диапазона — сбавляем. Отказ внутри диапазона цель не меняет: добивать
 * последний подход до предела — обычная работа, а не знак, что вес тяжёл.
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
  const lighter = round2(top - stepOf(top))
  if (last.reserve === 'NONE' && weakest < plan.repsMin && lighter > 0)
    return { weight: lighter, reps: plan.repsMin, kind: 'drop-weight' }
  // Не выше верха диапазона: цель «прибавь ещё повтор» не должна выходить за план
  return { weight: top, reps: Math.min(plan.repsMax, weakest + 1), kind: 'add-reps' }
}

// ── Цель на подход ──────────────────────────────────────────────────────────

/** Подход легче этой доли рабочего веса — подводящий, а не рабочий */
const LEAD_IN = 0.85

/** Сколько подводящих подходов ждём, если в прошлый раз их не было: дальше лёгкий вес — уже выбор человека */
const LEAD_IN_SETS = 2

/** На сколько сбавить вес, когда повторов вышло ниже диапазона: в методиках с подстройкой по ходу это 5–10 % */
const EASE = 0.075

const easedWeight = (weight: number) => {
  const step = stepOf(weight)
  return round2(weight - Math.max(step, Math.round((weight * EASE) / step) * step))
}

type DoneSet = { weight: number; reps: number }

/**
 * Цель следующего подхода. Решение на упражнение (nextTarget) — одно на тренировку, а подходы разные:
 * при том же весе повторы от подхода к подходу падают, перед рабочим весом идут подводящие,
 * а человек может взять не тот вес, что в цели. Поэтому каждый подход считаем отдельно:
 * от того же по счёту подхода прошлого раза и от того, что уже сделано сегодня.
 * Сделанное сегодня важнее расчёта: цель, которая спорит с фактом, сбивает.
 * На время расчёта нет: ориентир — тот же подход прошлого раза.
 * null — подсказывать нечего: нет ни истории, ни сегодняшних подходов
 */
export const setTarget = (
  last: { sets: DoneSet[]; reserve?: Reserve | null } | null | undefined,
  plan: { repsMin: number; repsMax: number; measure: Measure; targetWeight?: number | null; plannedSets?: number },
  today: DoneSet[],
): SetTarget | null => {
  const lastSets = last?.sets ?? []
  const same = lastSets[today.length]
  if (isTimed(plan.measure)) return same ? { weight: same.weight, reps: same.reps, kind: 'last' } : null
  const cap = plan.repsMax > 0 ? plan.repsMax : Infinity
  const previous = today.at(-1)
  if (previous && plan.plannedSets && today.length >= plan.plannedSets)
    return { weight: previous.weight, reps: previous.reps, kind: 'repeat' }

  const base = nextTarget(last, plan)
  const top = Math.max(0, ...lastSets.map(s => s.weight))
  // Подводящие прошлого раза — всё, что шло до первого подхода с рабочим весом
  const warmups = top > 0 ? lastSets.findIndex(s => s.weight === top) : 0
  const lastWork = lastSets.slice(warmups)

  let lead = 0
  if (base) {
    while (lead < today.length && today[lead]!.weight < base.weight * LEAD_IN) lead++
    // Лёгких подходов больше, чем бывает подводящих, — человек сегодня работает этим весом
    if (lead > Math.max(warmups, LEAD_IN_SETS)) lead = 0
  }
  const work = today.slice(lead)
  const done = work.at(-1)

  // Расчёт на этот рабочий подход: повторы — от того же подхода прошлого раза, а не от самого слабого
  const ref = lastWork[work.length]
  const own = base && ref && ref.weight === base.weight ? ref : null
  const planned: SetTarget | null = !base
    ? null
    : own && base.kind === 'add-reps'
      ? { ...base, reps: Math.min(cap, own.reps + 1) }
      : base

  if (!done) {
    if (base && same && today.length < warmups) return { weight: same.weight, reps: same.reps, kind: 'warmup' }
    if (planned) return planned
    return same ? { weight: same.weight, reps: same.reps, kind: 'last' } : null
  }

  if (done.weight > 0 && done.reps < plan.repsMin) {
    const lighter = easedWeight(done.weight)
    if (lighter > 0) return { weight: lighter, reps: plan.repsMin, kind: 'ease' }
  }
  // Вес как в цели и повторы считаются по подходам: держим расчёт, но не выше только что сделанного
  if (planned && done.weight === planned.weight && planned.kind === 'add-reps') {
    const reps = Math.min(planned.reps, done.reps)
    return { weight: planned.weight, reps, kind: reps < planned.reps ? 'keep' : planned.kind }
  }
  if (!base && same) {
    const reps = Math.min(same.reps, done.reps)
    return { weight: done.weight, reps, kind: reps < same.reps ? 'keep' : 'last' }
  }
  return { weight: done.weight, reps: Math.min(done.reps, cap), kind: 'repeat' }
}
