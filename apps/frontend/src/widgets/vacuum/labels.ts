import { pluralize } from '@front-cmdt/utils/pluralize'

import type { VacuumLevel, VacuumPose } from '@sportbot/api/entities/vacuum'
import { SET_FORMS } from '@/shared/lib/plural-forms'

export const POSE_LABEL: Record<VacuumPose, string> = {
  LYING: 'лёжа',
  ALL_FOURS: 'на четвереньках',
  STANDING: 'стоя',
}

/** «4 подхода по 10 с, лёжа» */
export const levelSummary = ({ holds, seconds, pose }: VacuumLevel) =>
  `${holds} ${pluralize(holds, SET_FORMS)} по ${seconds} с, ${POSE_LABEL[pose]}`
