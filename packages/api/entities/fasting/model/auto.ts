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

export type FastAutoStart = {
  /** Идущее голодание, которое надо закрыть временем взятой цели */
  close?: { id: string; endedAt: string }
  /** Новое голодание цикла */
  start?: { startedAt: string; targetMinutes: number }
}

/**
 * Что сделать в начале цикла — те же правила, что FastingService.autoStart на сервере: решение за цикл
 * принимается один раз, поэтому вызывать только когда отметка цикла ещё старая.
 * Прошлое голодание не закрыли кнопкой, а цель взята — закрываем по цели и начинаем новое; цель не взята —
 * не трогаем. В цикле уже что-то было (начал сам, закончил после времени старта) — не начинаем
 */
export const planFastAutoStart = (settings: FastingSettings, fasts: Fast[], cycleStart: number): FastAutoStart => {
  const running = fasts.find(f => !f.endedAt)
  const start = { startedAt: new Date(cycleStart).toISOString(), targetMinutes: settings.fastMinutes }
  if (running) {
    const startedAt = Date.parse(running.startedAt)
    const goalAt = startedAt + running.targetMinutes * MINUTE_MS
    if (startedAt >= cycleStart || goalAt > cycleStart) return {}
    return { close: { id: running.id, endedAt: new Date(goalAt).toISOString() }, start }
  }
  const touched = fasts.some(
    f => Date.parse(f.startedAt) >= cycleStart || (f.endedAt != null && Date.parse(f.endedAt) > cycleStart),
  )
  return touched ? {} : { start }
}
