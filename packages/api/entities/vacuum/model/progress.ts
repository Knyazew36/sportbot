import { VACUUM_MAX_LEVEL, VACUUM_SUCCESS_DAYS } from './levels'
import type { VacuumPose, VacuumSessionProgress } from './types'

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

/** Поза для следующего занятия — как в последнем; без истории «лёжа» */
export function suggestedPose(sessions: readonly VacuumSessionProgress[]): VacuumPose {
  return newestFirst(sessions)[0]?.pose ?? 'LYING'
}

// У каждой позы свой прогресс: занятия в других для неё как будто не было
const inPose = (sessions: readonly VacuumSessionProgress[], pose: VacuumPose) =>
  newestFirst(sessions.filter(session => session.pose === pose))

/** Сколько разных дней с успешным занятием в непрерывном хвосте истории этой позы на этом уровне */
export function successDays(sessions: readonly VacuumSessionProgress[], pose: VacuumPose, level: number): number {
  const days = new Set<string>()
  for (const session of inPose(sessions, pose)) {
    if (session.level !== level) break
    if (isSuccessful(session)) days.add(session.date)
  }
  return days.size
}

/**
 * Уровень для следующего занятия в позе — из истории (порядок любой). Берётся уровень последнего занятия
 * в этой позе: выбранный вручную действует сам собой. Неуспешные занятия уровень не понижают.
 */
export function suggestedLevel(sessions: readonly VacuumSessionProgress[], pose: VacuumPose): number {
  const level = inPose(sessions, pose)[0]?.level
  if (level === undefined) return 1
  return successDays(sessions, pose, level) >= VACUUM_SUCCESS_DAYS ? Math.min(VACUUM_MAX_LEVEL, level + 1) : level
}
