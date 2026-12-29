import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { getAccessToken, replaceAccessToken } from '../../client'
import {
  linkControllerConfirmEmail,
  linkControllerCreateCode,
  linkControllerNotify,
  linkControllerRequestEmail,
  linkControllerState,
  linkControllerUnlink,
  linkControllerUnlinkEmail,
} from '../../generated/link/link'
import type { LinkNotifyDto, LinkStateResponseDto } from '../../generated/model'
import type { ConfirmEmailLinkValues, UnlinkEmailValues } from './model/schemas'

export type LinkState = LinkStateResponseDto
export type Messenger = LinkState['linked'][number]

export const MESSENGER_LABEL: Record<Messenger, string> = { TELEGRAM: 'Telegram', MAX: 'MAX' }

export const linkKeys = {
  state: ['link', 'state'] as const,
}

export const linkStateQuery = () =>
  queryOptions({
    queryKey: linkKeys.state,
    queryFn: () => linkControllerState(),
    // Привязку завершают во втором мессенджере — при возврате в приложение состояние уже другое
    staleTime: 0,
    // «Я» после перезапуска сразу с привязками: обновлённые придут следом
    meta: { persist: true },
  })

/** Привязанные мессенджеры и куда слать вопросы (business-tz, 22.4) */
export const useLinkState = () => useQuery(linkStateQuery())

/** Одноразовая ссылка на бота во втором мессенджере: перейти по ней — и аккаунты объединятся */
export const useCreateLinkCode = () =>
  useMutation({
    // Без канала сервер сам берёт первый непривязанный мессенджер
    mutationFn: (channel: Messenger | void) => linkControllerCreateCode(channel ? { channel } : {}),
    // Ссылка сразу показывается в шторке
    meta: { skipSuccessToast: true },
  })

export const useUnlink = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (channel: Messenger) => linkControllerUnlink({ channel }),
    meta: { successMessage: 'Мессенджер отвязан' },
    onSuccess: state => queryClient.setQueryData(linkKeys.state, state),
  })
}

export const useSetNotify = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (channels: LinkNotifyDto['channels']) => linkControllerNotify({ channels }),
    meta: { successMessage: 'Напоминания будут приходить туда' },
    onSuccess: state => queryClient.setQueryData(linkKeys.state, state),
  })
}

export const useRequestEmailLink = () =>
  useMutation({
    mutationFn: (email: string) => linkControllerRequestEmail({ email }),
    meta: { successMessage: 'Код отправлен на почту', inlineFieldErrors: true },
  })

export const useConfirmEmailLink = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ConfirmEmailLinkValues) => linkControllerConfirmEmail(body),
    meta: { successMessage: 'Почта привязана', inlineFieldErrors: true },
    onSuccess: state => queryClient.setQueryData(linkKeys.state, state),
  })
}

export const useUnlinkEmail = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (body: UnlinkEmailValues) => {
      // Смотрим до запроса: сервер отзывает токен раньше своего ответа, и параллельный запрос
      // с 401 успел бы стереть его — новый тогда не сохранился бы
      const byToken = !!getAccessToken()
      return { ...(await linkControllerUnlinkEmail(body)), byToken }
    },
    meta: { successMessage: 'Почта отвязана', inlineFieldErrors: true },
    onSuccess: ({ accessToken, byToken, ...state }) => {
      // Прежние токены сервер отзывает — без замены следующий запрос разлогинит. Мини-приложение ходит
      // по данным запуска: токен ему не нужен, а сохранённый подменил бы собой вход через мессенджер
      if (accessToken && byToken) replaceAccessToken(accessToken)
      queryClient.setQueryData(linkKeys.state, state)
    },
  })
}
