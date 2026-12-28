// Личные рекорды тренировки без сервера — порт StatsService.records и помощников (server stats/stats.service.ts)
import type { ExerciseMeasure } from '../generated/model'

/** В чём считается прогресс: вес или, если веса нет, повторы; на время — секунды или минуты */
export type ProgressUnit = 'kg' | 'reps' | 'sec' | 'min'

export type BestSet = { weight: number; reps: number; value: number }

export type SetRow = { weight: number; reps: number }

export type PersonalRecord = {
  exerciseId: number
  name: string
  unit: ProgressUnit
  value: number
  /** Повторы лучшего подхода: при том же весе рекорд — это больше повторов */
  reps: number
  previous: number
  previousReps: number
}

/** Подход a лучше b: больше вес, при равном весе — больше повторов. Без веса сравниваются повторы */
export const betterSet = (a: BestSet, b: BestSet): boolean => (a.weight !== b.weight ? a.weight > b.weight : a.reps > b.reps)

export const timedUnit = (measure: ExerciseMeasure): ProgressUnit | null =>
  measure === 'MINUTES' ? 'min' : measure === 'TIME' ? 'sec' : null

/** Секунды подхода в единице прогресса: у кардио минуты с одним знаком */
export const fromSeconds = (unit: ProgressUnit | null, value: number): number => (unit === 'min' ? Math.round(value / 6) / 10 : value)

export const unitOf = (sets: SetRow[], measure: ExerciseMeasure): ProgressUnit =>
  timedUnit(measure) ?? (sets.some(s => s.weight > 0) ? 'kg' : 'reps')

/** Номер лучшего подхода; -1 — подходов с весом нет */
export const bestIndexOf = (sets: SetRow[], unit: ProgressUnit): number => {
  // Без веса вес не сравниваем: случайные «2,5 кг» в отжиманиях не должны перебить повторы
  const asSet = (s: SetRow): BestSet => ({ weight: unit === 'kg' ? s.weight : 0, reps: s.reps, value: 0 })
  let best = -1
  sets.forEach((s, i) => {
    if (unit === 'kg' && s.weight <= 0) return
    if (best < 0 || betterSet(asSet(s), asSet(sets[best]!))) best = i
  })
  return best
}

export const bestSetOf = (sets: SetRow[], unit: ProgressUnit): BestSet | null => {
  const index = bestIndexOf(sets, unit)
  if (index < 0) return null
  const set = sets[index]!
  return unit === 'kg'
    ? { weight: set.weight, reps: set.reps, value: set.weight }
    : { weight: 0, reps: set.reps, value: fromSeconds(unit, set.reps) }
}

/**
 * С чем сравнивать упражнение: в суперсете вес берут меньше, и рядом с обычными такие подходы читались бы
 * как спад. Были обычные — сравниваем только их; делали только в суперсете — сравнивать остаётся его
 */
export const comparableRows = <T extends { superset?: boolean }>(rows: T[]): T[] => {
  const regular = rows.filter(r => !r.superset)
  return regular.length ? regular : rows
}

/**
 * Рекорды тренировки: лучший подход упражнения лучше всего, что было до неё.
 * history — подходы этих упражнений в засчитанных тренировках, начатых раньше этой
 */
export const workoutRecords = (
  today: { exerciseId: number; name: string; measure: ExerciseMeasure; sets: SetRow[]; superset?: boolean }[],
  history: { exerciseId: number; sets: SetRow[]; superset?: boolean }[],
): PersonalRecord[] => {
  type Entry = { exerciseId: number; name: string; measure: ExerciseMeasure; superset: boolean; sets: SetRow[] }
  // Одно упражнение и в суперсете, и отдельно — это два разных сравнения
  const byExercise = new Map<string, Entry>()
  for (const item of today) {
    if (!item.sets.length) continue
    const { exerciseId, name, measure, superset = false } = item
    const key = `${exerciseId}:${superset}`
    const entry = byExercise.get(key) ?? { exerciseId, name, measure, superset, sets: [] }
    entry.sets.push(...item.sets)
    byExercise.set(key, entry)
  }
  const records: PersonalRecord[] = []
  for (const { exerciseId, name, measure, superset, sets } of byExercise.values()) {
    // Обычные сравниваются с обычными; суперсет — только пока обычных у упражнения не было
    const earlier = comparableRows(history.filter(h => h.exerciseId === exerciseId))
    const before = earlier.filter(h => !!h.superset === superset).flatMap(h => h.sets)
    if (!before.length) continue
    const unit = unitOf([...before, ...sets], measure)
    const best = bestSetOf(sets, unit)
    const previous = bestSetOf(before, unit)
    // Подходов с весом раньше не было — сравнивать не с чем
    if (!previous || !best || !betterSet(best, previous)) continue
    records.push({
      exerciseId,
      name,
      unit,
      value: best.value,
      reps: best.reps,
      previous: previous.value,
      previousReps: previous.reps,
    })
  }
  return records
}

/**
 * Рекорд тоннажа: тренировка тяжелее любой более ранней. Первая и безвесовая — не рекорд.
 * @returns прежний лучший тоннаж или null, если рекорда нет
 */
export const tonnageRecordOf = (tonnage: number, earlier: number[]): { previous: number } | null => {
  const previous = Math.max(0, ...earlier)
  return tonnage > 0 && previous > 0 && tonnage > previous ? { previous } : null
}
