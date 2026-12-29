import { z } from 'zod'

export const newsSchema = z
  .object({
    text: z.string().trim().min(1, 'Напиши текст новости').max(3500, 'Не длиннее 3500 символов'),
    /** '' — без кнопки */
    screen: z.string(),
    screenText: z.string().trim().max(40, 'Не длиннее 40 символов'),
    image: z.custom<File | null>().refine(file => !file || file.size <= 5 * 1024 * 1024, 'Картинка до 5 МБ'),
    linkText: z.string().trim().max(40, 'Не длиннее 40 символов'),
    linkUrl: z
      .string()
      .trim()
      .regex(/^(https:\/\/\S+)?$/, 'Нужна ссылка https://'),
  })
  .refine(v => !v.linkUrl || !!v.linkText, { message: 'Подпиши кнопку', path: ['linkText'] })
  .refine(v => !v.linkText || !!v.linkUrl, { message: 'Добавь ссылку', path: ['linkUrl'] })
export type NewsValues = z.infer<typeof newsSchema>
