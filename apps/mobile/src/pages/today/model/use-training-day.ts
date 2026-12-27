import { useState } from 'react';

import { useSkipDay } from '@/shared/local/entities/day';

// Шторка «Другая тренировка» открывается из двух мест (карточка дня и «Планы поменялись?»), а рендерится одна
export const useTrainingDay = (onMissed: (suggestPause: boolean) => void) => {
  const [otherOpen, setOtherOpen] = useState(false);
  const skipDay = useSkipDay();

  return {
    otherOpen,
    setOtherOpen,
    openOther: () => setOtherOpen(true),
    skip: () => skipDay.mutateAsync().then((result) => onMissed(result.suggestPause)),
  };
};
