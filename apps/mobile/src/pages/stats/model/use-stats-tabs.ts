import { useFasting } from '@/shared/local/entities/fasting';
import { useVacuumSessions } from '@/shared/local/entities/vacuum';

import { TABS } from './use-tab';

/**
 * Вкладки статистики. «Голодание» есть только у тех, кто им пользуется: включил режим или уже вёл записи,
 * «Вакуум» — у кого есть хотя бы одно занятие
 */
export const useStatsTabs = () => {
  const fasting = useFasting().data;
  const vacuum = useVacuumSessions().data;
  const shown = {
    fasting: Boolean(fasting?.settings.enabled || fasting?.fasts.length),
    vacuum: Boolean(vacuum?.length),
  };
  return TABS.filter((tab) => (tab.value === 'fasting' || tab.value === 'vacuum' ? shown[tab.value] : true));
};
