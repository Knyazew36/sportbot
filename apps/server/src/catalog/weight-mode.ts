import type { Equipment, WeightMode } from '@/generated/prisma/client';

/**
 * Как считать вес — у любого упражнения, независимо от инвентаря. TOTAL — записан общий вес.
 * PAIR — два одинаковых веса (гантели, гири, блоки кроссовера), в подходе вес одного.
 * PER_SIDE — один вес, стороны по очереди, повторы на каждую. Копия для клиентов — packages/api/lib/weight-mode.ts
 */
export const WEIGHT_MODES = ['TOTAL', 'PAIR', 'PER_SIDE'] as const;

export const WEIGHT_MODE_TITLE: Record<WeightMode, string> = {
  TOTAL: 'общий вес',
  PAIR: 'два веса',
  PER_SIDE: 'стороны по очереди',
};

/** Режим новой записи: не указан — у гантелей два веса, у остального общий. */
export const weightModeFor = (
  equipment: Equipment | null | undefined,
  mode: WeightMode | undefined,
): WeightMode => mode ?? (equipment === 'DUMBBELL' ? 'PAIR' : 'TOTAL');

/** Поднято за упражнения, кг: вес × повторы, у двух весов и сторон по очереди — вдвое. */
export const tonnageOf = (
  items: {
    exercise: { weightMode: WeightMode };
    sets: { weight: unknown; reps: number }[];
  }[],
): number =>
  Math.round(
    items.reduce(
      (total, item) =>
        total +
        (item.exercise.weightMode === 'TOTAL' ? 1 : 2) *
          item.sets.reduce((sum, s) => sum + Number(s.weight) * s.reps, 0),
      0,
    ),
  );

/** Приставка двух весов: «2×10». */
export const pairPrefix = (mode: WeightMode): string =>
  mode === 'PAIR' ? '2×' : '';

/** Хвост после повторов: «10 на сторону». */
export const sideSuffix = (mode: WeightMode): string =>
  mode === 'PER_SIDE' ? ' на сторону' : '';
