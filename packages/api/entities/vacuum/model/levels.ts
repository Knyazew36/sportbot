import type { VacuumLevel, VacuumPose } from './types'

/** Позы от простой к сложной: в этом порядке их показываем */
export const VACUUM_POSES = ['LYING', 'ALL_FOURS', 'STANDING'] as const satisfies readonly VacuumPose[]

// Таблица и источники — docs/decisions/vacuum-method.md. Лестница одна на все позы
export const VACUUM_LEVELS: readonly VacuumLevel[] = [
  { level: 1, holds: 3, seconds: 5 },
  { level: 2, holds: 4, seconds: 10 },
  { level: 3, holds: 4, seconds: 15 },
  { level: 4, holds: 4, seconds: 20 },
  { level: 5, holds: 5, seconds: 25 },
  { level: 6, holds: 5, seconds: 30 },
]

export const VACUUM_MAX_LEVEL = VACUUM_LEVELS.length

/** Отдых между подходами */
export const VACUUM_REST_SECONDS = 60
/** Подготовка перед подходом: вдох — полный выдох */
export const VACUUM_PREPARE_SECONDS = 5
/** Сколько дней с успешным занятием нужно для следующего уровня */
export const VACUUM_SUCCESS_DAYS = 6

export function vacuumLevel(level: number): VacuumLevel {
  return VACUUM_LEVELS[Math.min(VACUUM_MAX_LEVEL, Math.max(1, level)) - 1]!
}
