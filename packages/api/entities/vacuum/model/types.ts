/** Поза из источников: от простой к сложной */
export type VacuumPose = 'LYING' | 'ALL_FOURS' | 'STANDING'

export type VacuumLevel = {
  level: number
  /** Сколько подходов */
  holds: number
  /** Сколько секунд держать в каждом */
  seconds: number
}

/** То, что нужно для оценки занятия и подбора уровня */
export type VacuumSessionProgress = {
  /** День занятия по часам пользователя, YYYY-MM-DD */
  date: string
  startedAt: string
  level: number
  pose: VacuumPose
  targetHolds: number
  targetSeconds: number
  /** Фактическое удержание по подходам, секунды */
  holds: number[]
}

/** Занятие из истории */
export type VacuumSession = VacuumSessionProgress & {
  id: number
  clientId: string
}
