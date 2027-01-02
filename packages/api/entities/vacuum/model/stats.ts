import { VACUUM_POSES } from './levels'
import type { VacuumSessionProgress } from './types'

/** Позы, в которых есть занятия, по порядку */
export function trainedPoses(sessions: readonly VacuumSessionProgress[]) {
  return VACUUM_POSES.filter(pose => sessions.some(session => session.pose === pose))
}

/** Самое долгое удержание за каждый день с занятием, от старых к новым; уровень — занятия с этим удержанием */
export function bestHoldByDay(sessions: readonly VacuumSessionProgress[]) {
  const days = new Map<string, { date: string; seconds: number; level: number }>()
  for (const { date, level, holds } of sessions) {
    const seconds = Math.max(0, ...holds)
    const best = days.get(date)
    if (!best || seconds > best.seconds || (seconds === best.seconds && level > best.level))
      days.set(date, { date, seconds, level })
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
}
