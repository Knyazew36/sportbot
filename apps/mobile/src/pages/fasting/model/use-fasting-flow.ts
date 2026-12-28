import { type Fast, type Fasting, fastingNow } from '@sportbot/api/entities/fasting';

import { useNow } from '@/shared/lib/hooks/use-now';
import { useSkipFast } from '@/shared/local/entities/fasting';

// Состояние экрана голодания: можно ли сейчас есть и действие «не считать».
// Всё считается от расписания и часов, а не тиками — свёрнутое приложение ничего не сбивает
export const useFastingFlow = (data: Fasting) => {
  const now = useNow();
  const skip = useSkipFast();

  return {
    now,
    state: fastingNow(data.settings, data.fasts, now),
    pending: skip.isPending,
    /** «Не считать» и обратно: отрезок остаётся в истории, но в серию не идёт */
    setSkipped: (fast: Fast, skipped: boolean) => skip.mutate({ id: fast.id, skipped }),
  };
};

export type FastingFlow = ReturnType<typeof useFastingFlow>;
