import { z } from 'zod'

import { FAST_MAX_MINUTES, FAST_MIN_MINUTES } from './protocols'

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

// Настройка режима. Окно — одним полем: круг двигает начало и длину вместе
export const fastingSetupSchema = z
  .object({
    window: z.object({
      start: z.string().regex(TIME, 'Время в формате ЧЧ:ММ'),
      minutes: z
        .number()
        .int()
        .min(FAST_MIN_MINUTES, 'Голод — от 12 часов')
        .max(FAST_MAX_MINUTES, 'Голод — до 23 часов'),
    }),
    remindBefore: z.number().int().min(0).max(120),
    remindStart: z.boolean(),
    remindGoal: z.boolean(),
    streakMode: z.enum(['DAILY', 'WEEKLY']),
    weeklyGoal: z.number().int().min(1).max(6),
  })
  .transform(({ window, ...rest }) => ({ fastStart: window.start, fastMinutes: window.minutes, ...rest }))
export type FastingSetupInput = z.input<typeof fastingSetupSchema>
export type FastingSetupValues = z.output<typeof fastingSetupSchema>
