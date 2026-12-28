import { useMutation, useQueryClient } from '@tanstack/react-query'

import { setAccessToken } from '../../client'
import { vkIdControllerComplete, vkIdControllerStart } from '../../generated/vk-id/vk-id'

/** Окно VK ID — нативная часть приложения; null — пользователь закрыл его сам */
export type VkIdAuthorize = (
  state: string,
  codeChallenge: string,
) => Promise<{ code: string; deviceId: string } | null>

/** Вход через VK ID: challenge с сервера → окно VK → обмен кода на сессию на сервере */
export const useVkIdLogin = (authorize: VkIdAuthorize) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const { state, codeChallenge } = await vkIdControllerStart()
      const result = await authorize(state, codeChallenge)
      return result ? vkIdControllerComplete({ state, ...result }) : null
    },
    // Успех видно сразу: гвард уводит с экрана входа
    meta: { skipSuccessToast: true },
    onSuccess: session => {
      if (!session) return
      setAccessToken(session.accessToken)
      void queryClient.invalidateQueries()
    },
  })
}
