// Статистика без сервера — порт server stats/stats.service.ts и stats-app.service.ts на строках
// локальной базы (дни 'YYYY-MM-DD'). Запросов нет: история приходит готовыми строками
import type { CalendarMark, ExerciseMeasure, MuscleRole, PlanDayStatus, PlanDayType, WeightMode } from '../generated/model'
import { type Reserve, reserveOf } from './reserve'
import {
  type BestSet,
  betterSet,
  bestIndexOf,
  bestSetOf,
  type ProgressUnit,
  type SetRow,
  unitOf,
} from './records'
import { addDays, diffDays, weekdayOf, weekStart } from './time'

/** Период по умолчанию, дней */
export const DEFAULT_PERIOD_DAYS = 92
/** Последних точек в мини-графике списка */
const SPARK_POINTS = 12
/** «Стоит»: за столько дней ≥2 тренировки с упражнением, и ни одна не побила прежний лучший подход */
const STALL_DAYS = 21

export type ProgressStatus = 'growing' | 'flat' | 'stalled' | 'idle'

/**
 * Упражнение одной засчитанной тренировки с подходами. Порядок строк — как на сервере:
 * по дате тренировки, при равной — по порядку записи
 */
export type HistoryRow = {
  /** id экрана упражнения тренировки */
  id: number
  exerciseId: number
  /** Верх диапазона повторов из плана — для «пора прибавить вес» */
  repsMax: number
  name: string
  measure: ExerciseMeasure
  weightMode: WeightMode
  date: string
  /** Делалось в суперсете: с обычными подходами не сравнивается */
  superset?: boolean
  /** Отдых нужен только истории упражнения: остальные расчёты его не читают */
  sets: (SetRow & { restBeforeSeconds?: number | null; reserve?: Reserve | null })[]
}

export type ProgressPoint = BestSet & { date: string }

export type ExerciseProgress = {
  id: number
  name: string
  unit: ProgressUnit
  weightMode: WeightMode
  best: BestSet
  periodBest: BestSet | null
  delta: number
  deltaUnit: ProgressUnit
  sessions: number
  lastDate: string
  status: ProgressStatus
  raise: boolean
  spark: number[]
}

const round1 = (value: number): number => Math.round(value * 10) / 10

/** Первый день периода из days дней, считая сегодня */
export const periodStart = (today: string, days = DEFAULT_PERIOD_DAYS) => addDays(today, -(days - 1))

// ── Посещаемость ────────────────────────────────────────────────────────────

/**
 * Выполненные / запланированные за период: в знаменателе DONE, MISSED и PENDING до сегодня;
 * PAUSED и разовые перенесённые дни не входят. Не больше 100%
 */
export const attendance = (
  days: { date: string; type: PlanDayType; status: PlanDayStatus }[],
  from: string,
  to: string,
  today: string,
) => {
  const own = days.filter(d => d.type === 'PLANNED' && d.date >= from && d.date <= to)
  const done = own.filter(d => d.status === 'DONE').length
  const planned = done + own.filter(d => d.status === 'MISSED' || (d.status === 'PENDING' && d.date < today)).length
  return { done, planned, percent: planned ? Math.min(100, Math.round((done / planned) * 100)) : 0 }
}

/**
 * Недели до регистрации без данных — не «ноль», а «нас ещё не было»: с начала ряда их убираем.
 * Неделя с данными остаётся и раньше регистрации — тренировку могли внести задним числом.
 * joined — день регистрации; пустая строка — неизвестен, ряд не трогаем
 */
export const sinceKnown = <T extends { weekStart: string }>(weeks: T[], joined: string, hasData: (week: T) => boolean) => {
  if (!joined) return weeks
  const from = weekStart(joined)
  const first = weeks.findIndex(w => w.weekStart >= from || hasData(w))
  return first < 0 ? weeks.slice(-1) : weeks.slice(first)
}

// ── Нагрузка ────────────────────────────────────────────────────────────────

/**
 * Окно баланса мышц: weeks календарных недель, считая текущую, но не раньше регистрации.
 * span — на сколько недель делить: по прошедшим дням (текущая неделя ещё идёт), не меньше одной
 */
export const muscleWindow = (today: string, weeks: number, joined: string) => {
  const start = addDays(weekStart(today), -7 * (weeks - 1))
  const from = joined && start < joined ? joined : start
  return { from, span: Math.max(1, (diffDays(today, from) + 1) / 7) }
}

/** Подходы на мышцу: основная — 1 за подход, вспомогательная — 0,5; простой режим — плановые подходы */
export const muscleLoad = (
  items: { detailed: boolean; sets: number; plannedSets: number; muscles: { muscleId: number; role: MuscleRole }[] }[],
) => {
  const load = new Map<number, number>()
  for (const item of items) {
    const sets = item.detailed ? item.sets : item.plannedSets
    for (const muscle of item.muscles)
      load.set(muscle.muscleId, (load.get(muscle.muscleId) ?? 0) + sets * (muscle.role === 'PRIMARY' ? 1 : 0.5))
  }
  return load
}

// ── Прогресс ────────────────────────────────────────────────────────────────

/**
 * Точка — лучший подход тренировки. Был хоть один подход с весом — тренировки без веса пропускаем:
 * «0 кг» на графике читается как провал
 */
export const progressOf = (rows: HistoryRow[], measure: ExerciseMeasure) => {
  const unit = unitOf(
    rows.flatMap(r => r.sets),
    measure,
  )
  return { unit, points: pointsOf(rows, unit) }
}

const pointsOf = (rows: HistoryRow[], unit: ProgressUnit) =>
  rows.flatMap((r): ProgressPoint[] => {
    const best = bestSetOf(r.sets, unit)
    return best ? [{ date: r.date, ...best }] : []
  })

/**
 * Строки, по которым считаются сравнения (тренд, дельта, 1ПМ, рекорды), и отдельная серия суперсета.
 * Обычных с результатом нет — суперсет и есть основная серия, второй нет
 */
const splitRows = (rows: HistoryRow[], unit: ProgressUnit) => {
  const regular = rows.filter(r => !r.superset && bestSetOf(r.sets, unit))
  return regular.length ? { main: regular, superset: rows.filter(r => r.superset) } : { main: rows, superset: [] }
}

const topOf = (points: ProgressPoint[]) => points.reduce((top, p) => (betterSet(p, top) ? p : top))

/**
 * Изменение за период: последняя тренировка против первой, со знаком — спад виден так же, как рост.
 * Вес не менялся — изменение в повторах
 */
const deltaOf = (points: ProgressPoint[], unit: ProgressUnit) => {
  if (points.length < 2) return { delta: 0, deltaUnit: unit }
  const first = points[0]!
  const last = points.at(-1)!
  if (unit === 'kg' && last.weight === first.weight) return { delta: last.reps - first.reps, deltaUnit: 'reps' as const }
  return { delta: round1(last.value - first.value), deltaUnit: unit }
}

/** «Не делали» — в периоде пусто (суперсет тоже считается, см. summarize); «стоит» — за STALL_DAYS ≥2 тренировки, и ни одна не побила лучшее до них */
const statusOf = (points: ProgressPoint[], delta: number, today: string): ProgressStatus => {
  const since = addDays(today, -(STALL_DAYS - 1))
  const recent = points.filter(p => p.date >= since)
  const before = points.filter(p => p.date < since)
  if (recent.length >= 2 && before.length) {
    const top = topOf(before)
    if (!recent.some(p => betterSet(p, top))) return 'stalled'
  }
  return delta > 0 ? 'growing' : 'flat'
}

/** Пора прибавить вес: во всех подходах с самым тяжёлым весом взят верх диапазона повторов */
const raiseOf = (row: HistoryRow, unit: ProgressUnit) => {
  if (unit !== 'kg') return false
  const top = Math.max(...row.sets.map(s => s.weight))
  if (top <= 0) return false
  // Большой запас — вес лёгкий, прибавлять можно и не добрав повторы: как add-weight-easy у nextTarget
  return reserveOf(row.sets) === 'MANY' || row.sets.filter(s => s.weight === top).every(s => s.reps >= row.repsMax)
}

/** Значение мини-графика: у упражнения с весом — расчётный максимум, он растёт и от веса, и от повторов */
const sparkOf = (point: ProgressPoint, unit: ProgressUnit) =>
  unit === 'kg' ? round1(point.weight * (1 + point.reps / 30)) : point.value

/** Тренировка короче — случайное нажатие, длиннее — забыли закрыть: в среднюю длительность не идут */
const TIMED_MINUTES = { min: 5, max: 300 }

/** Длительность тренировки, мин; null — времени верить нельзя: закрыта автоматически или внесена вручную */
export const timedMinutes = (workout: { status: string; startedAt: string; finishedAt: string | null }) => {
  if (workout.status !== 'FINISHED' || !workout.finishedAt) return null
  const minutes = Math.round((Date.parse(workout.finishedAt) - Date.parse(workout.startedAt)) / 60_000)
  return minutes >= TIMED_MINUTES.min && minutes <= TIMED_MINUTES.max ? minutes : null
}

/** Сводка упражнения за период; null — точек нет */
export const summarize = (rows: HistoryRow[], from: string, today: string): ExerciseProgress | null => {
  const first = rows[0]
  if (!first) return null
  const all = progressOf(rows, first.measure)
  if (!all.points.length) return null
  const { unit } = all
  const { main } = splitRows(rows, unit)
  const points = pointsOf(main, unit)
  const period = points.filter(p => p.date >= from)
  // Тренировки и давность — по всем: суперсет тоже «делали»
  const done = all.points.filter(p => p.date >= from)
  const { delta, deltaUnit } = deltaOf(period, unit)
  const top = topOf(points)
  const periodTop = period.length ? topOf(period) : null
  return {
    id: first.exerciseId,
    name: first.name,
    unit,
    weightMode: first.weightMode,
    best: { weight: top.weight, reps: top.reps, value: top.value },
    periodBest: periodTop && { weight: periodTop.weight, reps: periodTop.reps, value: periodTop.value },
    delta,
    deltaUnit,
    sessions: done.length,
    lastDate: all.points.at(-1)!.date,
    status: done.length ? statusOf(points, delta, today) : 'idle',
    raise: period.length > 0 && raiseOf(main.at(-1)!, unit),
    spark: period.slice(-SPARK_POINTS).map(p => sparkOf(p, unit)),
  }
}

export const groupByExercise = (rows: HistoryRow[]) => {
  const groups = new Map<number, HistoryRow[]>()
  for (const row of rows) groups.set(row.exerciseId, [...(groups.get(row.exerciseId) ?? []), row])
  return groups
}

/** Список прогресса: основа программы сверху, давно заброшенные — в конце */
export const progressList = (
  rows: HistoryRow[],
  options: { from: string; today: string; status?: 'growing' | 'stalled'; limit?: number },
) => {
  const list = [...groupByExercise(rows).values()]
    .map(group => summarize(group, options.from, options.today))
    .filter((e): e is ExerciseProgress => !!e)
    .filter(e => !options.status || e.status === options.status)
    .sort(
      (a, b) =>
        Number(a.status === 'idle') - Number(b.status === 'idle') ||
        b.sessions - a.sessions ||
        a.name.localeCompare(b.name, 'ru'),
    )
  return options.limit ? list.slice(0, options.limit) : list
}

/** Расчётный 1ПМ по Эпли: лучший из подходов с весом; один повтор — и есть максимум */
export const e1rmOf = (sets: SetRow[]) => {
  let best: { value: number; weight: number; reps: number } | null = null
  for (const s of sets) {
    if (s.weight <= 0 || s.reps <= 0) continue
    const value = round1(s.reps === 1 ? s.weight : s.weight * (1 + s.reps / 30))
    if (!best || value > best.value) best = { value, weight: s.weight, reps: s.reps }
  }
  return best
}

/** Прогресс одного упражнения: шапка, точки периода и, по запросу, расчётный 1ПМ (только по весу) */
export const exerciseProgress = (
  rows: HistoryRow[],
  exercise: { id: number; name: string; measure: ExerciseMeasure; weightMode: WeightMode },
  options: { from: string; today: string; addE1rm?: boolean },
) => {
  const { unit } = progressOf(rows, exercise.measure)
  const { main, superset } = splitRows(rows, unit)
  const inPeriod = (list: HistoryRow[]) => pointsOf(list, unit).filter(p => p.date >= options.from)
  const result = {
    id: exercise.id,
    name: exercise.name,
    unit,
    weightMode: exercise.weightMode,
    summary: rows.length ? summarize(rows, options.from, options.today) : null,
    points: inPeriod(main),
    supersetPoints: inPeriod(superset),
  }
  if (!options.addE1rm || unit !== 'kg') return result
  const all = main.flatMap(r => {
    const estimate = e1rmOf(r.sets)
    return estimate ? [{ date: r.date, ...estimate }] : []
  })
  const period = all.filter(p => p.date >= options.from)
  const best = period.length ? period.reduce((top, p) => (p.value > top.value ? p : top)) : null
  const view = (e: (typeof all)[number] | null) => e && { value: e.value, weight: e.weight, reps: e.reps }
  return {
    ...result,
    e1rm: {
      current: view(all.at(-1) ?? null),
      best: view(best),
      points: period.map(({ date, value }) => ({ date, value })),
    },
  }
}

/** id строк, где лучший подход побил все более ранние. Первая тренировка — не рекорд */
const recordRows = (rows: HistoryRow[], unit: ProgressUnit) => {
  const result = new Set<number>()
  let top: BestSet | null = null
  for (const row of rows) {
    const best = bestSetOf(row.sets, unit)
    if (!best) continue
    if (top && betterSet(best, top)) result.add(row.id)
    if (!top || betterSet(best, top)) top = best
  }
  return result
}

/** История тренировок с упражнением, новые сверху: подходы, лучший из них, был ли рекорд */
export const sessionsOf = (rows: HistoryRow[]) => {
  const unit = progressOf(rows, rows[0]?.measure ?? 'REPS').unit
  const records = recordRows(splitRows(rows, unit).main, unit)
  return [...rows].reverse().map(r => ({
    id: r.id,
    date: r.date,
    superset: !!r.superset,
    sets: r.sets.map(s => ({ weight: s.weight, reps: s.reps, restBeforeSeconds: s.restBeforeSeconds ?? null })),
    bestIndex: bestIndexOf(r.sets, unit),
    isRecord: records.has(r.id),
  }))
}

/** Лента рекордов, новые сверху; from — только рекорды с этой даты, сравнение — со всей историей */
export const recordsFeed = (rows: HistoryRow[], options: { from?: string; limit?: number } = {}) => {
  const feed: {
    date: string
    exerciseId: number
    name: string
    unit: ProgressUnit
    weightMode: WeightMode
    set: BestSet
    previous: BestSet
  }[] = []
  for (const [exerciseId, group] of groupByExercise(rows)) {
    const { unit } = progressOf(group, group[0]!.measure)
    const points = pointsOf(splitRows(group, unit).main, unit)
    let top: ProgressPoint | null = null
    for (const point of points) {
      if (top && betterSet(point, top) && (!options.from || point.date >= options.from))
        feed.push({
          date: point.date,
          exerciseId,
          name: group[0]!.name,
          unit,
          weightMode: group[0]!.weightMode,
          set: { weight: point.weight, reps: point.reps, value: point.value },
          previous: { weight: top.weight, reps: top.reps, value: top.value },
        })
      if (!top || betterSet(point, top)) top = point
    }
  }
  // Стабильная сортировка: при одной дате порядок — как у сервера (по упражнениям)
  feed.sort((a, b) => b.date.localeCompare(a.date))
  return options.limit ? feed.slice(0, options.limit) : feed
}

// ── Календарь ───────────────────────────────────────────────────────────────

/** Отметка дня календаря статистики — как markOf в StatsAppService */
export const calendarMark = (
  profile: { trainingDays: number[] },
  date: string,
  today: string,
  day: { status: PlanDayStatus; type: PlanDayType } | undefined,
  trained: boolean,
  pauses: { startDate: string; endDate: string | null; endedAt: string | null }[],
): CalendarMark => {
  if (day?.status === 'DONE' || trained) return 'DONE'
  if (day?.status === 'MISSED') return 'MISSED'
  if (day?.status === 'PAUSED') return 'PAUSED'
  // Прошедший день крон закроет только через сутки, но для календаря он уже пропуск
  if (day?.status === 'PENDING' && date < today) return day.type === 'RESCHEDULED' ? 'REST' : 'MISSED'
  // endedAt — момент, а дата — день: сравниваем по дню снятия
  const paused = pauses.some(
    p => date >= p.startDate && (!p.endDate || date <= p.endDate) && (!p.endedAt || date <= p.endedAt.slice(0, 10)),
  )
  if (paused) return 'PAUSED'
  if (day?.status === 'PENDING') return 'PLAN'
  // Впереди дней плана ещё нет — тренировочный день берём из расписания
  return date >= today && profile.trainingDays.includes(weekdayOf(date)) ? 'PLAN' : 'REST'
}
