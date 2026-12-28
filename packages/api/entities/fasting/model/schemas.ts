import { z } from 'zod'

import { FAST_MAX_MINUTES, FAST_MIN_MINUTES } from './protocols'

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const LOCAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

/** Дольше трёх суток — почти наверняка забытый таймер, а не голодание */
const MAX_FAST_MS = 72 * 3_600_000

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
    remindGoal: z.boolean(),
    streakMode: z.enum(['DAILY', 'WEEKLY']),
    weeklyGoal: z.number().int().min(1).max(6),
  })
  .transform(({ window, ...rest }) => ({ fastStart: window.start, fastMinutes: window.minutes, ...rest }))
export type FastingSetupInput = z.input<typeof fastingSetupSchema>
export type FastingSetupValues = z.output<typeof fastingSetupSchema>

// Время из <input type="datetime-local">: строка без пояса читается по часам устройства
const moment = z
  .string()
  .regex(LOCAL, 'Выбери дату и время')
  .refine(v => Date.parse(v) <= Date.now() + 60_000, 'Это время ещё не наступило')

/** «Начал раньше» и «поел раньше»: одно время */
export const fastMomentSchema = z.object({ at: moment }).transform(v => new Date(v.at).toISOString())
export type FastMomentInput = z.input<typeof fastMomentSchema>

/** Правка записи из истории */
export const fastEditSchema = z
  .object({ startedAt: moment, endedAt: moment })
  .refine(v => Date.parse(v.endedAt) > Date.parse(v.startedAt), {
    message: 'Конец должен быть позже начала',
    path: ['endedAt'],
  })
  .refine(v => Date.parse(v.endedAt) - Date.parse(v.startedAt) <= MAX_FAST_MS, {
    message: 'Голодание — не дольше трёх суток',
    path: ['endedAt'],
  })
  .transform(v => ({
    startedAt: new Date(v.startedAt).toISOString(),
    endedAt: new Date(v.endedAt).toISOString(),
  }))
export type FastEditInput = z.input<typeof fastEditSchema>
export type FastEditValues = z.output<typeof fastEditSchema>
