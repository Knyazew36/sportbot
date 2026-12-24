import { lastSetHint, type WorkoutItem } from '@sportbot/api/entities/workout';
import { nextTarget } from '@sportbot/api/lib/strength';

/**
 * Следующий подход упражнения: номер, цель и тот же подход прошлого раза.
 * Цель держится до выполнения плана, а не до первого подхода: вес нужен перед каждым
 */
export const exerciseNow = (item: WorkoutItem) => {
  const done = item.sets.length;
  const number = done + 1;
  const planDone = item.plannedSets > 0 && done >= item.plannedSets;
  return {
    done,
    number,
    planDone,
    target: planDone ? null : nextTarget(item.last, item),
    hint: lastSetHint(item.last, number) ?? null,
  };
};
