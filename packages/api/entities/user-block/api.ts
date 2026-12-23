import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { programKeys } from '../program'
import { socialKeys } from '../social'
import type { UserBlockResponseDto } from '../../generated/model'
import {
  userBlockControllerCreate,
  userBlockControllerList,
  userBlockControllerRemove,
} from '../../generated/user-block/user-block'

export type UserBlock = UserBlockResponseDto

export const userBlockKeys = {
  list: ['user-block', 'list'] as const,
}

export const useUserBlocks = () =>
  useQuery({
    queryKey: userBlockKeys.list,
    queryFn: () => userBlockControllerList(),
  })

/** Блокировка убирает человека из друзей и его программы из каталога */
export const useBlockUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (userId: number) => userBlockControllerCreate({ userId }),
    meta: { successMessage: 'Заблокировал' },
    onSuccess: (_, userId) => {
      queryClient.removeQueries({ queryKey: socialKeys.friend(userId) })
      void queryClient.invalidateQueries({ queryKey: socialKeys.friends })
      void queryClient.invalidateQueries({ queryKey: userBlockKeys.list })
      void queryClient.invalidateQueries({ queryKey: programKeys.all })
    },
  })
}

export const useUnblockUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => userBlockControllerRemove(id),
    meta: { successMessage: 'Разблокировал' },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userBlockKeys.list })
      void queryClient.invalidateQueries({ queryKey: programKeys.all })
    },
  })
}
