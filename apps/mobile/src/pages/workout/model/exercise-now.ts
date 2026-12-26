import { setTargetOf, type WorkoutItem } from '@sportbot/api/entities/workout';

/**
 * Следующий подход упражнения: номер и цель.
 * Цель считается на каждый подход заново — от прошлого раза и от сделанного сегодня.
 * После плана она остаётся: по ней подставляются поля подхода сверх плана
 */
export const exerciseNow = (item: WorkoutItem) => {
  const done = item.sets.length;
  const number = done + 1;
  const planDone = item.plannedSets > 0 && done >= item.plannedSets;
  return {
    done,
    number,
    planDone,
    target: setTargetOf(item),
  };
};
