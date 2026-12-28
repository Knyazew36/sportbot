import { addDays, weekStart } from '../../../lib/time'
import { dayKeyOf, toDayMinutes, wrapDay } from './clock'
import { MINUTES_IN_DAY } from './protocols'
import type { Fast, FastingSettings } from './types'

const MINUTE_MS = 60_000

// ── Состояние сейчас ────────────────────────────────────────────────────────

type Shared = {
  /** Запись текущего цикла — того, что начался в последний fastStart. null — цикл не в зачёте: режим включили после его начала */
  fast: Fast | null
  /** 0..1 — какая часть отрезка или окна прошла */
  progress: number
  /** Сколько осталось до смены состояния */
  leftMs: number
}

export type FastingNow =
  | (Shared & {
      /** Есть нельзя */
      phase: 'fasting'
      startedAt: number
      /** Когда можно есть */
      goalAt: number
      elapsedMs: number
      targetMs: number
    })
  | (Shared & {
      /** Окно еды */
      phase: 'eating'
      /** Когда окно закроется и начнётся следующий отрезок */
      closesAt: number
    })

/**
 * Можно ли сейчас есть — только по расписанию и часам устройства: кнопок старта и конца нет,
 * поэтому состояние не зависит от того, что и когда нажимали
 */
export const fastingNow = (settings: FastingSettings, fasts: Fast[], now: number): FastingNow => {
  const date = new Date(now)
  const nowMinutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60
  const sinceStart = wrapDay(nowMinutes - toDayMinutes(settings.fastStart))
  const startedAt = now - sinceStart * MINUTE_MS
  // Начало записи ставят сервер и телефон ровно по минуте расписания
  const fast = fasts.find(f => Math.abs(Date.parse(f.startedAt) - startedAt) < MINUTE_MS) ?? null

  if (sinceStart < settings.fastMinutes) {
    const targetMs = settings.fastMinutes * MINUTE_MS
    const elapsedMs = sinceStart * MINUTE_MS
    return {
      phase: 'fasting',
      fast,
      startedAt,
      goalAt: startedAt + targetMs,
      elapsedMs,
      targetMs,
      leftMs: targetMs - elapsedMs,
      progress: elapsedMs / targetMs,
    }
  }

  const eatMinutes = MINUTES_IN_DAY - settings.fastMinutes
  const leftMs = (MINUTES_IN_DAY - sinceStart) * MINUTE_MS
  return {
    phase: 'eating',
    fast,
    leftMs,
    closesAt: now + leftMs,
    progress: (sinceStart - settings.fastMinutes) / eatMinutes,
  }
}

// ── История по дням ─────────────────────────────────────────────────────────

export const fastMinutesOf = (fast: Fast, now = Date.now()): number =>
  Math.max(0, ((fast.endedAt ? Date.parse(fast.endedAt) : now) - Date.parse(fast.startedAt)) / MINUTE_MS)

/** Отрезок в зачёте: дошёл до цели и его не просили не считать */
export const isFastCompleted = (fast: Fast): boolean =>
  !fast.skipped && !!fast.endedAt && fastMinutesOf(fast) >= fast.targetMinutes

export type FastingDay = {
  /** 'YYYY-MM-DD' — день, когда голодание закончилось */
  date: string
  /** Отрезок дня, мин; 0 — записей нет */
  minutes: number
  targetMinutes: number
  completed: boolean
  /** Отрезок был, но его попросили не считать */
  skipped: boolean
}

/** Законченные голодания по дням окончания: голод идёт через полночь, и засчитывается дню, когда поел */
const groupByDay = (fasts: Fast[]): Map<string, FastingDay> => {
  const days = new Map<string, FastingDay>()
  for (const fast of fasts) {
    if (!fast.endedAt) continue
    const date = dayKeyOf(fast.endedAt)
    const minutes = fastMinutesOf(fast)
    const completed = isFastCompleted(fast)
    const prev = days.get(date)
    // Двух отрезков в дне по расписанию не бывает — только у записей прежней версии: засчитанный важнее длинного
    if (prev && (prev.completed > completed || (prev.completed === completed && prev.minutes >= minutes))) continue
    days.set(date, { date, minutes, targetMinutes: fast.targetMinutes, completed, skipped: fast.skipped })
  }
  return days
}

/** Последние count дней подряд, от старых к новым; дни без записей — с нулём */
export const fastingDays = (fasts: Fast[], today: string, count: number, targetMinutes: number): FastingDay[] => {
  const days = groupByDay(fasts)
  return Array.from({ length: count }, (_, i) => {
    const date = addDays(today, i - count + 1)
    return days.get(date) ?? { date, minutes: 0, targetMinutes, completed: false, skipped: false }
  })
}

/** Текущая неделя с понедельника */
export const fastingWeek = (fasts: Fast[], today: string, targetMinutes: number): FastingDay[] => {
  const days = groupByDay(fasts)
  const monday = weekStart(today)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i)
    return days.get(date) ?? { date, minutes: 0, targetMinutes, completed: false, skipped: false }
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

/** Сколько отрезков в зачёте за всё время */
export const countedFasts = (fasts: Fast[]): number => fasts.filter(isFastCompleted).length
