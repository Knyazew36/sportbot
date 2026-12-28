import { useMutation, useQuery } from '@tanstack/react-query'

import { linkControllerSummary } from '../../generated/link/link'
import type { AccountSummaryResponseDto, SyncMergeDto } from '../../generated/model'
import { profileControllerResetData } from '../../generated/profile/profile'
import { syncControllerMerge } from '../../generated/sync/sync'

export type AccountSummary = AccountSummaryResponseDto

export type GuestMergeData = SyncMergeDto

export const guestTransferKeys = {
  summary: ['guest-transfer', 'summary'] as const,
}

export const fetchAccountSummary = () => linkControllerSummary()

/** Что лежит в аккаунте — для выбора между ним и записями телефона */
export const useAccountSummary = () =>
  useQuery({
    queryKey: guestTransferKeys.summary,
    queryFn: fetchAccountSummary,
    // Цифры на экране выбора решают, что сотрётся: из кеша их не берём
    staleTime: 0,
    gcTime: 0,
  })

/** Стереть тренировки и программы аккаунта, оставив сам аккаунт, способы входа, настройки и друзей */
export const useResetAccountData = () =>
  useMutation({
    mutationFn: () => profileControllerResetData({ confirmation: 'удалить' }),
    // Шаг переноса: тост один, в конце, когда записи телефона уже в аккаунте
    meta: { skipSuccessToast: true },
  })

/** Добавить в аккаунт записи гостя, пачкой. Только добавляет, повтор той же пачки дублей не плодит */
export const mergeGuestRecords = (data: GuestMergeData) => syncControllerMerge(data)
