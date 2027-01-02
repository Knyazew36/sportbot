import { VACUUM_MAX_LEVEL, VACUUM_SUCCESS_DAYS } from './levels'
import type { VacuumSessionProgress } from './types'

/** Все подходы цели сделаны и каждый из них не короче цели */
export function isSuccessful({
  holds,
  targetHolds,
  targetSeconds,
}: Pick<VacuumSessionProgress, 'holds' | 'targetHolds' | 'targetSeconds'>): boolean {
  return holds.length >= targetHolds && holds.slice(0, targetHolds).every(seconds => seconds >= targetSeconds)
}

const newestFirst = (sessions: readonly VacuumSessionProgress[]) =>
  [...sessions].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))

/** Сколько разных дней с успешным занятием в непрерывном хвосте истории этого уровня */
export function successDays(sessions: readonly VacuumSessionProgress[], level: number): number {
  const days = new Set<string>()
  for (const session of newestFirst(sessions)) {
    if (session.level !== level) break
    if (isSuccessful(session)) days.add(session.date)
  }
  return days.size
}

/**
 * Уровень для следующего занятия — из истории (порядок любой). Берётся уровень последнего занятия:
 * выбранный вручную действует сам собой. Неуспешные занятия уровень не понижают.
 */
export function suggestedLevel(sessions: readonly VacuumSessionProgress[]): number {
  const level = newestFirst(sessions)[0]?.level
  if (level === undefined) return 1
  return successDays(sessions, level) >= VACUUM_SUCCESS_DAYS ? Math.min(VACUUM_MAX_LEVEL, level + 1) : level
}
