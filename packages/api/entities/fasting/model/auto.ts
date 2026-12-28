import { MINUTES_IN_DAY } from './protocols'
import { toDayMinutes } from './clock'
import type { Fast, FastingSettings } from './types'

const MINUTE_MS = 60_000

/** Минуты суток в поясе пользователя */
const zoneMinutes = (timeZone: string, now: number): number => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(now))
  const get = (type: 'hour' | 'minute') => Number(parts.find(p => p.type === type)?.value ?? 0)
  return (get('hour') % 24) * 60 + get('minute')
}

/** Последний наступивший момент fastStart в поясе пользователя, ровно по минуте — как cycleStart на сервере */
export const fastCycleStart = (fastStart: string, timeZone: string, now: number): number => {
  const passed = (zoneMinutes(timeZone, now) - toDayMinutes(fastStart) + MINUTES_IN_DAY) % MINUTES_IN_DAY
  return Math.floor(now / MINUTE_MS) * MINUTE_MS - passed * MINUTE_MS
}

/**
 * Начала циклов, по которым ещё не решено, от старых к новым: после отметки `after` и до текущего.
 * Телефон мог быть закрыт несколько дней — пропущенные отрезки идут в зачёт задним числом.
 * Отметки нет — только текущий цикл
 */
export const fastCycleStarts = (
  fastStart: string,
  timeZone: string,
  after: number | null,
  now: number,
  limit = 30,
): number[] => {
  const starts: number[] = []
  let start = fastCycleStart(fastStart, timeZone, now)
  while (starts.length < limit && (after == null ? !starts.length : start > after)) {
    starts.unshift(start)
    start = fastCycleStart(fastStart, timeZone, start - MINUTE_MS)
  }
  return starts
}

export type FastSchedulePlan = {
  /** Идущие отрезки, которые дошли до цели: закрываются её временем */
  close: { id: string; endedAt: string }[]
  /** Отрезки новых циклов; endedAt — если цель уже позади */
  start: { startedAt: string; endedAt: string | null; targetMinutes: number }[]
}

/**
 * Что записать по расписанию — те же правила, что FastingService.autoFinish и autoStart на сервере:
 * отрезок начинается в fastStart и заканчивается в момент цели сам. Цикл пропускаем, если на его начало
 * уже приходится другая запись (прежняя версия с ручным стартом, смена расписания)
 * @param cycleStarts начала циклов, по которым ещё не решено, от старых к новым
 */
export const planFastSchedule = (
  settings: FastingSettings,
  fasts: Fast[],
  cycleStarts: number[],
  now: number,
): FastSchedulePlan => {
  const plan: FastSchedulePlan = { close: [], start: [] }
  const spans = fasts.map(fast => {
    const from = Date.parse(fast.startedAt)
    const goalAt = from + fast.targetMinutes * MINUTE_MS
    if (fast.endedAt) return { from, to: Date.parse(fast.endedAt) }
    if (goalAt > now) return { from, to: Infinity }
    plan.close.push({ id: fast.id, endedAt: new Date(goalAt).toISOString() })
    return { from, to: goalAt }
  })
  const targetMs = settings.fastMinutes * MINUTE_MS
  for (const from of cycleStarts) {
    if (spans.some(span => span.from < from + targetMs && span.to > from)) continue
    const goalAt = from + targetMs
    spans.push({ from, to: goalAt > now ? Infinity : goalAt })
    plan.start.push({
      startedAt: new Date(from).toISOString(),
      endedAt: goalAt > now ? null : new Date(goalAt).toISOString(),
      targetMinutes: settings.fastMinutes,
    })
  }
  return plan
}
