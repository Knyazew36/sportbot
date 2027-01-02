import { useState } from 'react'

import { local } from '@/shared/lib/storage'

// Закрытый баннер не возвращается; как у голодания, помнит это только устройство
const KEY = 'sb:vacuum-promo-hidden'

export const useVacuumPromo = () => {
  const [hidden, setHidden] = useState(() => local.get(KEY) === '1')

  return {
    hidden,
    dismiss: () => {
      local.set(KEY, '1')
      setHidden(true)
    },
  }
}
