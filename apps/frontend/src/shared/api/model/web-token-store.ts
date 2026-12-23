import type { TokenStore } from '@sportbot/api/client'

import { local, session } from '@/shared/lib/storage'

const ACCESS_TOKEN_KEY = 'access_token'

// Где лежал токен до очистки: замена может прийти уже после того, как 401 его стёр
let rememberedBeforeClear = true

const isRemembered = (): boolean => {
  if (session.get(ACCESS_TOKEN_KEY)) return false
  return local.get(ACCESS_TOKEN_KEY) ? true : rememberedBeforeClear
}

/** remember=true — токен переживает закрытие браузера (localStorage), false — только вкладку (sessionStorage) */
export const webTokenStore: TokenStore = {
  get: () => local.get(ACCESS_TOKEN_KEY) ?? session.get(ACCESS_TOKEN_KEY),
  set: (token, remember = isRemembered()) => {
    if (remember) {
      local.set(ACCESS_TOKEN_KEY, token)
      session.remove(ACCESS_TOKEN_KEY)
    } else {
      session.set(ACCESS_TOKEN_KEY, token)
      local.remove(ACCESS_TOKEN_KEY)
    }
  },
  clear: () => {
    rememberedBeforeClear = isRemembered()
    local.remove(ACCESS_TOKEN_KEY)
    session.remove(ACCESS_TOKEN_KEY)
  },
}
