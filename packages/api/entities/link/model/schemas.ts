import { z } from 'zod'

import { codeSchema, emailSchema, newPasswordSchema } from '../../session/model/schemas'

// ── Привязка почты ──────────────────────────────────────────────────────────

export const linkEmailSchema = z.object({ email: z.string().trim().pipe(emailSchema) })
export type LinkEmailValues = z.infer<typeof linkEmailSchema>

/** Пароль придумывают, только если у аккаунта его ещё нет; иначе поля на экране нет и пустая строка не уходит */
export const confirmEmailLinkSchema = (needsPassword: boolean) =>
  z.object({
    code: codeSchema,
    password: (needsPassword ? newPasswordSchema : z.string()).transform(value => value || undefined),
  })
export type ConfirmEmailLinkInput = z.input<ReturnType<typeof confirmEmailLinkSchema>>
export type ConfirmEmailLinkValues = z.output<ReturnType<typeof confirmEmailLinkSchema>>

// ── Отвязка почты ───────────────────────────────────────────────────────────

export const unlinkEmailSchema = (needsPassword: boolean) =>
  z.object({
    currentPassword: (needsPassword ? z.string().min(1, 'Введи пароль').max(72) : z.string()).transform(
      value => value || undefined,
    ),
  })
export type UnlinkEmailInput = z.input<ReturnType<typeof unlinkEmailSchema>>
export type UnlinkEmailValues = z.output<ReturnType<typeof unlinkEmailSchema>>
