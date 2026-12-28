import { useFasting } from '@/shared/local/entities/fasting';

import { TABS } from './use-tab';

/** Вкладки статистики. «Голодание» есть только у тех, кто им пользуется: включил режим или уже вёл записи */
export const useStatsTabs = () => {
  const fasting = useFasting().data;
  const shown = fasting?.settings.enabled || Boolean(fasting?.fasts.length);
  return shown ? TABS : TABS.filter((tab) => tab.value !== 'fasting');
};
