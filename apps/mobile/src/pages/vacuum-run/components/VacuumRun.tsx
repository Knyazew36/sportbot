import type { VacuumLevel, VacuumPose, VacuumSessionProgress } from '@sportbot/api/entities/vacuum';

import { useCloseRun } from '../model/use-close-run';
import { useVacuumRunFlow } from '../model/use-vacuum-run-flow';
import { RunStage } from './RunStage';
import { RunSummary } from './RunSummary';

type VacuumRunProps = { level: VacuumLevel; pose: VacuumPose; history?: VacuumSessionProgress[] };

// Один заход на занятие: либо шаги с таймером, либо итог
export const VacuumRun = ({ level, pose, history }: VacuumRunProps) => {
  const close = useCloseRun();
  const flow = useVacuumRunFlow(level, pose, close);

  return flow.phase === 'done' ? (
    <RunSummary flow={flow} level={level} history={history} onClose={close} />
  ) : (
    <RunStage flow={flow} level={level} onClose={close} />
  );
};
