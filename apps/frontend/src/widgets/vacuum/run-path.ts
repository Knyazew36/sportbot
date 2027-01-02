import type { VacuumPose } from '@sportbot/api/entities/vacuum'
import { ROUTES } from '@/shared/config/paths'

export const vacuumRunPath = (level: number, pose: VacuumPose) => `${ROUTES.VACUUM_RUN}?level=${level}&pose=${pose}`
