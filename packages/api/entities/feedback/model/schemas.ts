import { z } from 'zod'

export const feedbackSchema = z.object({
  text: z.string().trim().min(5, 'Напиши хотя бы пару слов').max(1000, 'До 1000 символов'),
})
export type FeedbackValues = z.infer<typeof feedbackSchema>

/** Жалоба уходит обращением: к тексту приложение само добавляет, на что жалуются */
export const reportSchema = z.object({
  reason: z.string().trim().min(5, 'Напиши, что не так').max(800, 'До 800 символов'),
})
export type ReportValues = z.infer<typeof reportSchema>
