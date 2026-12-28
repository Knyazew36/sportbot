import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  fastingControllerCreate,
  fastingControllerFinish,
  fastingControllerList,
  fastingControllerRemove,
  fastingControllerSettings,
  fastingControllerUpdate,
  fastingControllerUpdateSettings,
} from '../../generated/fasting/fasting'
import type { FastResponseDto } from '../../generated/model'
import type { Fast, Fasting, FastingSettings } from './model/types'

export const fastingKeys = {
  all: ['fasting'] as const,
}

/** Серия и график считаются на клиенте из истории: берём её одной страницей. Глубже — почти три года записей */
const HISTORY_LIMIT = 1000

// Запись в приложении живёт под clientId: он один и в вебе, и в базе телефона
const toFast = (dto: FastResponseDto): Fast => ({
  id: dto.clientId,
  startedAt: dto.startedAt,
  endedAt: dto.endedAt,
  targetMinutes: dto.targetMinutes,
})

const byStart = (fasts: Fast[]) => [...fasts].sort((a, b) => b.startedAt.localeCompare(a.startedAt))

/** Режим голодания и история записей одним запросом: таймер, серия и график считаются из них на клиенте */
export const useFasting = () =>
  useQuery({
    queryKey: fastingKeys.all,
    queryFn: async (): Promise<Fasting> => {
      const [settings, list] = await Promise.all([
        fastingControllerSettings(),
        fastingControllerList({ limit: HISTORY_LIMIT }),
      ])
      return { settings, fasts: (list.items ?? []).map(toFast) }
    },
    // Голодание начинается само на сервере по расписанию — экран должен это увидеть без перезагрузки
    refetchInterval: 60_000,
  })

// Мутация возвращает изменённую часть — кладём в кэш без повторного запроса
const useApplyFasting = () => {
  const queryClient = useQueryClient()
  return (change: (data: Fasting) => Fasting) => {
    const applied = queryClient.setQueryData<Fasting>(fastingKeys.all, data => data && change(data))
    // Экран открыли мутацией раньше, чем загрузился запрос, — дочитываем
    if (!applied) void queryClient.invalidateQueries({ queryKey: fastingKeys.all })
  }
}

const useApplyFast = () => {
  const apply = useApplyFasting()
  return (dto: FastResponseDto) => {
    const fast = toFast(dto)
    apply(data => ({ ...data, fasts: byStart([fast, ...data.fasts.filter(f => f.id !== fast.id)]) }))
  }
}

export const useUpdateFastingSettings = () => {
  const apply = useApplyFasting()
  return useMutation({
    mutationFn: ({ disclaimerAcceptedAt, ...patch }: Partial<FastingSettings>) =>
      fastingControllerUpdateSettings({ ...patch, ...(disclaimerAcceptedAt ? { disclaimerAcceptedAt } : {}) }),
    meta: { successMessage: 'Сохранил', inlineFieldErrors: true },
    onSuccess: settings => apply(data => ({ ...data, settings })),
  })
}

/** Начать голодание сейчас или с указанного времени (ISO), если таймер включили позже */
export const useStartFast = () => {
  const apply = useApplyFast()
  return useMutation({
    mutationFn: (startedAt?: string) => fastingControllerCreate(startedAt ? { startedAt } : {}),
    meta: { successMessage: 'Голодание началось', inlineFieldErrors: true },
    onSuccess: apply,
  })
}

/** Закончить голодание сейчас или указанным временем (ISO) */
export const useFinishFast = () => {
  const apply = useApplyFast()
  return useMutation({
    mutationFn: ({ id, endedAt }: { id: string; endedAt?: string }) =>
      fastingControllerFinish(id, endedAt ? { endedAt } : {}),
    meta: { successMessage: 'Голодание записал', inlineFieldErrors: true },
    onSuccess: apply,
  })
}

export const useUpdateFast = () => {
  const apply = useApplyFast()
  return useMutation({
    mutationFn: ({ id, ...patch }: Pick<Fast, 'id' | 'startedAt' | 'endedAt'>) => fastingControllerUpdate(id, patch),
    meta: { successMessage: 'Запись исправил', inlineFieldErrors: true },
    onSuccess: apply,
  })
}

export const useDeleteFast = () => {
  const apply = useApplyFasting()
  return useMutation({
    mutationFn: (id: string) => fastingControllerRemove(id),
    meta: { successMessage: 'Запись удалил' },
    onSuccess: ({ clientId }) => apply(data => ({ ...data, fasts: data.fasts.filter(f => f.id !== clientId) })),
  })
}
