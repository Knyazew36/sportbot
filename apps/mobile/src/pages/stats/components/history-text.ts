import { pluralize } from '@front-cmdt/utils/pluralize';

import type { VacuumSessionProgress } from '@sportbot/api/entities/vacuum';

import { SET_OF_FORMS } from '@/shared/lib/plural-forms';
import { POSE_LABEL } from '@/widgets/vacuum/labels';

/** «Уровень 2 · лёжа · 4 из 4 подходов», а если что-то недодержано — «3 из 4 по цели» */
export const sessionSummary = ({ level, pose, holds, targetHolds, targetSeconds }: VacuumSessionProgress) => {
  const short = holds.some((seconds) => seconds < targetSeconds);
  const done = short ? holds.filter((seconds) => seconds >= targetSeconds).length : holds.length;
  const tail = short ? 'по цели' : pluralize(targetHolds, SET_OF_FORMS, { withCount: false });
  return `Уровень ${level} · ${POSE_LABEL[pose]} · ${done} из ${targetHolds} ${tail}`;
};
