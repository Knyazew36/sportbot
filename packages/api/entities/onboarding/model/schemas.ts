import { z } from 'zod'

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

// Шаг 0 (только приложение): пол — от него расцветка
export const onboardingGenderSchema = z.object({
  gender: z.enum(['MALE', 'FEMALE'], { message: 'Выбери пол' }),
})
export type OnboardingGenderValues = z.infer<typeof onboardingGenderSchema>

// Шаг 1: тренировочные дни, 0..6, 0 — воскресенье
export const onboardingDaysSchema = z.object({
  trainingDays: z.array(z.number().int().min(0).max(6)).min(1, 'Выбери хотя бы один день'),
})
export type OnboardingDaysValues = z.infer<typeof onboardingDaysSchema>

// Шаг 2: писать ли вообще. На экране заранее выбрано «не писать»: вопросы и напоминания нравятся не всем
export const onboardingRemindSchema = z.object({
  remind: z.enum(['yes', 'no'], { message: 'Выбери, писать ли тебе' }),
})
export type OnboardingRemindValues = z.infer<typeof onboardingRemindSchema>

// Шаг 2, если напоминать: время вопроса бота
export const onboardingTimesSchema = z.object({
  morningTime: z.string().trim().regex(TIME, 'Время в формате ЧЧ:ММ'),
})
export type OnboardingTimesValues = z.infer<typeof onboardingTimesSchema>
