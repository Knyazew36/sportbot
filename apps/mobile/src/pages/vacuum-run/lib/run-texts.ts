import { pluralize, type PluralForms } from '@front-cmdt/utils/pluralize';

import {
  isSuccessful,
  successDays,
  suggestedLevel,
  VACUUM_MAX_LEVEL,
  VACUUM_SUCCESS_DAYS,
  type VacuumPose,
  type VacuumSessionProgress,
} from '@sportbot/api/entities/vacuum';

import { SET_FORMS } from '@/shared/lib/plural-forms';

export const SECOND_FORMS: PluralForms = ['секунда', 'секунды', 'секунд'];
export const REST_SECOND_FORMS: PluralForms = ['секунда отдыха', 'секунды отдыха', 'секунд отдыха'];

export const PREPARE_HINT: Record<VacuumPose, string> = {
  LYING: 'Ляг на спину, согни колени. Выдохни весь воздух и приготовься втянуть живот.',
  ALL_FOURS: 'Встань на четвереньки, спина прямая. Выдохни весь воздух и приготовься втянуть живот.',
  STANDING: 'Встань прямо, ноги на ширине плеч. Выдохни весь воздух и приготовься втянуть живот.',
};

export const HOLD_HINT = 'Живот внутрь и вверх. Дыши мелко и спокойно, дыхание не задерживай.';

/** Что значит это занятие для уровня. Без истории (ещё не загрузилась) дни не считаем */
export const summaryText = (session: VacuumSessionProgress, history?: VacuumSessionProgress[]) => {
  const { level, pose, holds, targetHolds, targetSeconds } = session;
  const all = history && [session, ...history.filter((s) => s.startedAt !== session.startedAt)];

  if (!isSuccessful(session)) {
    const met = holds.slice(0, targetHolds).filter((seconds) => seconds >= targetSeconds).length;
    const stays = all && suggestedLevel(all, pose) === level ? ` Уровень остаётся ${level}.` : '';
    return `По цели ${met} ${pluralize(met, SET_FORMS, { withCount: false })} из ${targetHolds} — к новому уровню это занятие не засчитано.${stays}`;
  }

  if (level >= VACUUM_MAX_LEVEL) return 'Все подходы по цели.';
  if (!all) return 'Все подходы по цели — занятие засчитано.';
  const days = successDays(all, pose, level);
  return days >= VACUUM_SUCCESS_DAYS
    ? `Все подходы по цели. Следующий раз предложим уровень ${level + 1}.`
    : `Все подходы по цели — занятие засчитано: ${days} из ${VACUUM_SUCCESS_DAYS} дней до уровня ${level + 1}.`;
};
