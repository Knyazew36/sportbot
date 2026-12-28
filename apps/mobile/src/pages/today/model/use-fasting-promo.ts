import { useState } from 'react';

import { storage } from '@/shared/lib/storage';

// Закрытый баннер не возвращается. Пока хранится на устройстве: вместе с серверным модулем голодания
// переедет в профиль, чтобы не всплывать заново на другом телефоне
const KEY = 'sb:fasting-promo-hidden';

export const useFastingPromo = () => {
  const [hidden, setHidden] = useState(() => storage.getString(KEY) === '1');

  return {
    hidden,
    dismiss: () => {
      storage.set(KEY, '1');
      setHidden(true);
    },
  };
};
