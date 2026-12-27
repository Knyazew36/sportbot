import { useQuery } from '@tanstack/react-query'

import { PERSIST_GC_TIME } from '../../client'
import { appVersionControllerGet } from '../../generated/app-version/app-version'

export const appVersionKeys = {
  all: ['app-version'] as const,
}

/** Минимальная поддерживаемая версия мобилки */
export const useAppVersion = (enabled: boolean) =>
  useQuery({
    queryKey: appVersionKeys.all,
    queryFn: () => appVersionControllerGet(),
    enabled,
    // Блокировка старой версии должна держаться и без сети, после перезапуска
    meta: { persist: true },
    gcTime: PERSIST_GC_TIME,
    staleTime: 5 * 60_000,
  })
