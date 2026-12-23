import { session } from '@/shared/lib/storage'

// Шаг привязки переживает уход за кодом в почту и перезапуск: новый код гасит прежний
export type LinkDraft = {
  step: 'email' | 'code'
  email: string
  /** Раньше этого момента письмо повторно не просим */
  resendAt: number
  /** Вместе с кодом из письма */
  expiresAt: number
}

const KEY = 'link-email-draft'

export const RESEND_DELAY_MS = 30_000

export const CODE_TTL_MS = 15 * 60_000

export const secondsUntil = (moment: number): number => Math.max(0, Math.ceil((moment - Date.now()) / 1000))

export const clearLinkDraft = (): void => session.remove(KEY)

export const saveLinkDraft = (draft: LinkDraft): void => session.set(KEY, JSON.stringify(draft))

export const readLinkDraft = (): LinkDraft | null => {
  try {
    const draft = JSON.parse(session.get(KEY) ?? 'null') as LinkDraft | null
    if (draft && draft.expiresAt > Date.now()) return draft
  } catch {
    // испорченная запись — начинаем сначала
  }
  return null
}

/** «Назад» — отказ от привязки: шаг и адрес забываем, паузу перед письмом оставляем */
export const cancelLinkDraft = (): void => {
  const draft = readLinkDraft()
  if (draft) saveLinkDraft({ ...draft, step: 'email', email: '' })
}
