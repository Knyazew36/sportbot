import { addDays, weekStart } from '../../../lib/time'
import { dayKeyOf, toDayMinutes, wrapDay } from './clock'
import { MINUTES_IN_DAY } from './protocols'
import type { Fast, FastingSettings } from './types'

const MINUTE_MS = 60_000

// ── Состояние сейчас ────────────────────────────────────────────────────────

export type FastingNow =
  | {
      phase: 'fasting'
      fast: Fast
      elapsedMs: number
      targetMs: number
      /** 0..1, после цели остаётся 1 */
      progress: number
      reached: boolean
      /** Когда можно есть */
      goalAt: number
    }
  | {
      /** Окно еды: открыто по расписанию или уже поел в этом цикле. Дальше — автостарт в closesAt */
      phase: 'eating'
      leftMs: number
      /** Когда окно закроется */
      closesAt: number
      /** 0..1 — какая часть окна прошла; 0, пока до его конца дольше самого окна (поел раньше) */
      progress: number
    }
  | {
      /** Окно по расписанию уже закрыто, а голодание не запущено */
      phase: 'overdue'
      sinceMs: number
      /** Когда окно закрылось */
      closedAt: number
    }

export const activeFast = (fasts: Fast[]): Fast | undefined => fasts.find(f => !f.endedAt)

/**
 * Что сейчас: идёт голодание, окно еды или окно закрылось без старта. Время — по часам устройства.
 * Расписание фиксированное, но после «Поел» до следующего fastStart начинать нечего, даже вне окна
 */
export const fastingNow = (settings: FastingSettings, fasts: Fast[], now: number): FastingNow => {
  const fast = activeFast(fasts)
  if (fast) {
    const startedAt = Date.parse(fast.startedAt)
    const targetMs = fast.targetMinutes * MINUTE_MS
    const elapsedMs = Math.max(0, now - startedAt)
    return {
      phase: 'fasting',
      fast,
      elapsedMs,
      targetMs,
      progress: Math.min(1, elapsedMs / targetMs),
      reached: elapsedMs >= targetMs,
      goalAt: startedAt + targetMs,
    }
  }

  const date = new Date(now)
  const nowMinutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60
  const eatMinutes = MINUTES_IN_DAY - settings.fastMinutes
  const eatFrom = toDayMinutes(settings.fastStart) + settings.fastMinutes
  const sinceOpen = wrapDay(nowMinutes - eatFrom)
  const sinceStart = wrapDay(nowMinutes - toDayMinutes(settings.fastStart))
  // То же условие, по которому автостарт пропускает цикл (auto.ts)
  const lastStart = now - sinceStart * MINUTE_MS
  const ate = fasts.some(f => f.endedAt != null && Date.parse(f.endedAt) > lastStart)

  if (ate || sinceOpen < eatMinutes) {
    const left = MINUTES_IN_DAY - sinceStart
    const leftMs = left * MINUTE_MS
    return { phase: 'eating', leftMs, closesAt: now + leftMs, progress: Math.max(0, 1 - left / eatMinutes) }
  }
  const sinceMs = (sinceOpen - eatMinutes) * MINUTE_MS
  return { phase: 'overdue', sinceMs, closedAt: now - sinceMs }
}

// ── История по дням ─────────────────────────────────────────────────────────

export const fastMinutesOf = (fast: Fast, now = Date.now()): number =>
  Math.max(0, ((fast.endedAt ? Date.parse(fast.endedAt) : now) - Date.parse(fast.startedAt)) / MINUTE_MS)

export const isFastCompleted = (fast: Fast): boolean => !!fast.endedAt && fastMinutesOf(fast) >= fast.targetMinutes

export type FastingDay = {
  /** 'YYYY-MM-DD' — день, когда голодание закончилось */
  date: string
  /** Самое длинное голодание дня, мин; 0 — записей нет */
  minutes: number
  targetMinutes: number
  completed: boolean
}

/** Законченные голодания по дням окончания: голод идёт через полночь, и засчитывается дню, когда поел */
const groupByDay = (fasts: Fast[]): Map<string, FastingDay> => {
  const days = new Map<string, FastingDay>()
  for (const fast of fasts) {
    if (!fast.endedAt) continue
    const date = dayKeyOf(fast.endedAt)
    const minutes = fastMinutesOf(fast)
    const prev = days.get(date)
    if (prev && prev.minutes >= minutes) continue
    days.set(date, { date, minutes, targetMinutes: fast.targetMinutes, completed: minutes >= fast.targetMinutes })
  }
  return days
}

/** Последние count дней подряд, от старых к новым; дни без записей — с нулём */
export const fastingDays = (fasts: Fast[], today: string, count: number, targetMinutes: number): FastingDay[] => {
  const days = groupByDay(fasts)
  return Array.from({ length: count }, (_, i) => {
    const date = addDays(today, i - count + 1)
    return days.get(date) ?? { date, minutes: 0, targetMinutes, completed: false }
  })
}

/** Текущая неделя с понедельника */
export const fastingWeek = (fasts: Fast[], today: string, targetMinutes: number): FastingDay[] => {
  const days = groupByDay(fasts)
  const monday = weekStart(today)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i)
    return days.get(date) ?? { date, minutes: 0, targetMinutes, completed: false }
  })
}

// ── Серия ───────────────────────────────────────────────────────────────────

export type FastingStreak = {
  mode: FastingSettings['streakMode']
  /** Дней подряд или недель подряд */
  current: number
  best: number
  /** Сколько дней набрано на этой неделе */
  weekDone: number
  weekGoal: number
}

// Незакрытый последний интервал (сегодня, эта неделя) серию не рвёт: его ещё можно выполнить
const runFromEnd = (flags: boolean[]): number => {
  let i = flags.length - 1
  if (i >= 0 && !flags[i]) i -= 1
  let run = 0
  for (; i >= 0 && flags[i]; i -= 1) run += 1
  return run
}

const bestRun = (flags: boolean[]): number => {
  let best = 0
  let run = 0
  for (const flag of flags) {
    run = flag ? run + 1 : 0
    best = Math.max(best, run)
  }
  return best
}

export const fastingStreak = (settings: FastingSettings, fasts: Fast[], today: string): FastingStreak => {
  const days = groupByDay(fasts)
  const done = (date: string) => days.get(date)?.completed ?? false
  const first = [...days.keys()].sort()[0] ?? today
  const monday = weekStart(today)
  const weekDone = Array.from({ length: 7 }, (_, i) => addDays(monday, i)).filter(done).length
  const base = { mode: settings.streakMode, weekDone, weekGoal: settings.weeklyGoal }

  if (settings.streakMode === 'DAILY') {
    const flags: boolean[] = []
    for (let date = first; date <= today; date = addDays(date, 1)) flags.push(done(date))
    return { ...base, current: runFromEnd(flags), best: bestRun(flags) }
  }

  const flags: boolean[] = []
  for (let week = weekStart(first); week <= monday; week = addDays(week, 7)) {
    const count = Array.from({ length: 7 }, (_, i) => addDays(week, i)).filter(done).length
    flags.push(count >= settings.weeklyGoal)
  }
  return { ...base, current: runFromEnd(flags), best: bestRun(flags) }
}

/** Средняя длина законченных голоданий, мин; null — считать не из чего */
export const averageFastMinutes = (fasts: Fast[]): number | null => {
  const finished = fasts.filter(f => f.endedAt)
  if (!finished.length) return null
  return finished.reduce((sum, f) => sum + fastMinutesOf(f), 0) / finished.length
}
