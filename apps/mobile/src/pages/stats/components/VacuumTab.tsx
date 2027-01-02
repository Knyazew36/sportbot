import { useVacuumSessions } from '@/shared/local/entities/vacuum';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';

import { VacuumHistory } from './VacuumHistory';
import { VacuumHoldChart } from './VacuumHoldChart';

// Вкладка статистики: как растёт удержание и сами занятия
export const VacuumTab = () => {
  const sessions = useVacuumSessions();

  return (
    <SoftQueryState query={sessions}>
      {(data) => (
        <>
          <VacuumHoldChart sessions={data} />
          <VacuumHistory sessions={data} />
        </>
      )}
    </SoftQueryState>
  );
};
