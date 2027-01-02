import { useVacuumSessions } from '@sportbot/api/entities/vacuum'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'

import { VacuumHistory } from './VacuumHistory'
import { VacuumHoldChart } from './VacuumHoldChart'

// Вкладка статистики: как растёт удержание и сами занятия
export const VacuumTab = () => {
  const sessions = useVacuumSessions()

  return (
    <QueryScreen query={sessions}>
      {data => (
        <>
          <VacuumHoldChart sessions={data} />
          <VacuumHistory />
        </>
      )}
    </QueryScreen>
  )
}
