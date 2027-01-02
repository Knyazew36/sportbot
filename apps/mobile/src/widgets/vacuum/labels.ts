import { pluralize } from '@front-cmdt/utils/pluralize';

import type { VacuumLevel, VacuumPose } from '@sportbot/api/entities/vacuum';

import { SET_FORMS } from '@/shared/lib/plural-forms';

export const POSE_LABEL: Record<VacuumPose, string> = {
  LYING: 'лёжа',
  ALL_FOURS: 'на четвереньках',
  STANDING: 'стоя',
};

/** Варианты для переключателя поз: те же подписи с заглавной */
export const poseOptions = (poses: readonly VacuumPose[]) =>
  poses.map((value) => ({ value, label: POSE_LABEL[value].charAt(0).toUpperCase() + POSE_LABEL[value].slice(1) }));

/** «4 подхода по 10 с, лёжа» */
export const levelSummary = ({ holds, seconds }: VacuumLevel, pose: VacuumPose) =>
  `${holds} ${pluralize(holds, SET_FORMS, { withCount: false })} по ${seconds} с, ${POSE_LABEL[pose]}`;
