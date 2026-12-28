import { z } from 'zod'

import { isOlderThan } from '../../../lib/version'

const version = z
  .string()
  .trim()
  .regex(/^(\d+\.\d+\.\d+)?$/, 'Формат 1.2.3 или пусто')

// Порог блокировки выше последней версии запер бы всех: обновляться было бы не на что
export const appVersionsSchema = z
  .object({ latestVersion: version, minVersion: version })
  .refine(v => !v.minVersion || !!v.latestVersion, {
    message: 'Сначала укажи последнюю версию',
    path: ['latestVersion'],
  })
  .refine(v => !v.latestVersion || !isOlderThan(v.latestVersion, v.minVersion), {
    message: 'Не выше последней версии',
    path: ['minVersion'],
  })
export type AppVersionsValues = z.infer<typeof appVersionsSchema>
