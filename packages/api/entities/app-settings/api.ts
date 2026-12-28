import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { PERSIST_GC_TIME } from '../../client'
import { appSettingsControllerGet, appSettingsControllerUpdate } from '../../generated/app-settings/app-settings'
import type { UpdateAppSettingsDto } from '../../generated/model'

export const appSettingsKeys = {
  all: ['app-settings'] as const,
}

/** Настройки приложения из админки: открыты и без входа */
export const useAppSettings = () =>
  useQuery({
    queryKey: appSettingsKeys.all,
    queryFn: () => appSettingsControllerGet(),
    // Без сети и после перезапуска держится последнее, что прислал сервер
    meta: { persist: true },
    gcTime: PERSIST_GC_TIME,
    staleTime: 5 * 60_000,
  })

export const useUpdateAppSettings = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (dto: UpdateAppSettingsDto) => appSettingsControllerUpdate(dto),
    onSuccess: settings => queryClient.setQueryData(appSettingsKeys.all, settings),
    meta: { successMessage: 'Настройки сохранены' },
  })
}
