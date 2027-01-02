import { useState } from 'react';

import { storage } from '@/shared/lib/storage';

// Закрытый баннер не возвращается: флаг на устройстве, как у промо голодания
const KEY = 'sb:vacuum-promo-hidden';

export const useVacuumPromo = () => {
  const [hidden, setHidden] = useState(() => storage.getString(KEY) === '1');

  return {
    hidden,
    dismiss: () => {
      storage.set(KEY, '1');
      setHidden(true);
    },
  };
};
