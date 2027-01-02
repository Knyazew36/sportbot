import { useNavigate } from 'react-router'

import type { VacuumLevel, VacuumSession } from '@sportbot/api/entities/vacuum'
import { ROUTES } from '@/shared/config/paths'

import { useVacuumRunFlow } from '../model/use-vacuum-run-flow'
import { RunStage } from './RunStage'
import { RunSummary } from './RunSummary'

// Один заход на занятие: либо шаги с таймером, либо итог
export const VacuumRun = ({ level, history }: { level: VacuumLevel; history?: VacuumSession[] }) => {
  const navigate = useNavigate()
  const close = () => navigate(ROUTES.VACUUM, { replace: true })
  const flow = useVacuumRunFlow(level, close)

  return flow.phase === 'done' ? (
    <RunSummary
      flow={flow}
      level={level}
      history={history}
      onClose={close}
    />
  ) : (
    <RunStage
      flow={flow}
      level={level}
      onClose={close}
    />
  )
}
