import { VacuumPose } from '@/generated/prisma/client';

// Границы входных данных с запасом над таблицей уровней (packages/api, entities/vacuum)
export const VACUUM_MAX_LEVEL = 6;
export const VACUUM_MAX_HOLDS = 20;
export const VACUUM_MAX_HOLD_SECONDS = 600;

/** Поза занятия, присланного без неё (приложения без выбора позы): тогда она следовала из уровня */
export const vacuumPoseByLevel = (level: number): VacuumPose => {
  if (level <= 2) return VacuumPose.LYING;
  return level <= 4 ? VacuumPose.ALL_FOURS : VacuumPose.STANDING;
};
