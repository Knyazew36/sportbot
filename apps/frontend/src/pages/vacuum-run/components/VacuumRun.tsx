import type { VacuumLevel, VacuumPose, VacuumSession } from '@sportbot/api/entities/vacuum'
import { ROUTES } from '@/shared/config/paths'
import { useBack } from '@/shared/lib/hooks/use-back'

import { useVacuumRunFlow } from '../model/use-vacuum-run-flow'
import { RunStage } from './RunStage'
import { RunSummary } from './RunSummary'

// Один заход на занятие: либо шаги с таймером, либо итог
type VacuumRunProps = { level: VacuumLevel; pose: VacuumPose; history?: VacuumSession[] }

export const VacuumRun = ({ level, pose, history }: VacuumRunProps) => {
  // Занятие начинают со страницы вакуума или с «Сегодня»: закрытие возвращает туда шагом назад, иначе
  // в истории осталась бы вторая копия страницы и «Назад» открывала бы её же
  const close = useBack(ROUTES.VACUUM)
  const flow = useVacuumRunFlow(level, pose, close)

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
