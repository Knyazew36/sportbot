import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { VacuumSessionResponseDto } from '../../generated/model'
import { vacuumControllerCreate, vacuumControllerList, vacuumControllerRemove } from '../../generated/vacuum/vacuum'
import type { VacuumSessionValues } from './model/schemas'
import type { VacuumSession } from './model/types'

export const vacuumKeys = {
  all: ['vacuum'] as const,
  history: ['vacuum', 'history'] as const,
}

/** Уровень подбирается по непрерывному хвосту истории — берём её одной страницей, это годы занятий */
const HISTORY_LIMIT = 1000

const HISTORY_PAGE_SIZE = 20

const byStart = (sessions: VacuumSession[]) => [...sessions].sort((a, b) => b.startedAt.localeCompare(a.startedAt))

/** Занятия вакуумом, свежие первыми: из них считаются уровень и статистика */
export const useVacuumSessions = () =>
  useQuery({
    queryKey: vacuumKeys.all,
    queryFn: async (): Promise<VacuumSession[]> => (await vacuumControllerList({ limit: HISTORY_LIMIT })).items ?? [],
  })

/** История в статистике: страницами, свежие первыми */
export const useVacuumHistory = () =>
  useInfiniteQuery({
    queryKey: vacuumKeys.history,
    queryFn: async ({ pageParam }) => {
      const page = await vacuumControllerList({ page: pageParam, limit: HISTORY_PAGE_SIZE })
      return { items: (page.items ?? []) as VacuumSession[], meta: page.meta }
    },
    initialPageParam: 1,
    getNextPageParam: last => (last.meta?.hasNextPage ? last.meta.page + 1 : undefined),
  })

/** Зовётся после каждого подхода с полным списком: сервер идемпотентен по clientId */
export const useSaveVacuumSession = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: VacuumSessionValues) => vacuumControllerCreate(values),
    // Повтор безопасен: дубля не будет, а более короткий список сохранённый не затрёт
    retry: 2,
    // Сохранение идёт само посреди занятия: тост после каждого подхода только мешал бы, итог виден на экране
    meta: { skipSuccessToast: true },
    onSuccess: (saved: VacuumSessionResponseDto) => {
      const applied = queryClient.setQueryData<VacuumSession[]>(
        vacuumKeys.all,
        sessions => sessions && byStart([saved, ...sessions.filter(s => s.clientId !== saved.clientId)]),
      )
      // Общий ключ накрывает и историю; без него достаточно перечитать только её
      void queryClient.invalidateQueries({ queryKey: applied ? vacuumKeys.history : vacuumKeys.all })
    },
  })
}

export const useDeleteVacuumSession = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => vacuumControllerRemove(id),
    meta: { successMessage: 'Удалил занятие' },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: vacuumKeys.all }),
  })
}
