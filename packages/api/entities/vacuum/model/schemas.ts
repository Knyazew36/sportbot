import { z } from 'zod'

import { VACUUM_MAX_LEVEL, VACUUM_POSES } from './levels'

// Занятие, которое уходит на сервер после каждого подхода; без подходов записи нет
export const vacuumSessionSchema = z.object({
  clientId: z.uuid(),
  date: z.iso.date(),
  startedAt: z.iso.datetime(),
  level: z.number().int().min(1).max(VACUUM_MAX_LEVEL),
  pose: z.enum(VACUUM_POSES),
  targetHolds: z.number().int().positive(),
  targetSeconds: z.number().int().positive(),
  holds: z.array(z.number().int().positive()).min(1),
})
export type VacuumSessionValues = z.infer<typeof vacuumSessionSchema>
