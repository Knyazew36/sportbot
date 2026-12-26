import { RepsReserve } from '@/generated/prisma/client';

/**
 * Запас за упражнение: последний ответ среди подходов; null — не отвечал.
 * Ответ у подхода легче самого тяжёлого (сброс веса в конце) не в счёт: цель считается по тяжёлым
 * подходам, запас лёгкого про них ничего не говорит. Копия правила — packages/api/lib/reserve.ts.
 */
export const reserveOf = (
  sets: { weight: unknown; reserve?: RepsReserve | null }[],
): RepsReserve | null => {
  const asked = sets.findLast((s) => s.reserve);
  if (!asked) return null;
  const top = Math.max(...sets.map((s) => Number(s.weight)));
  return Number(asked.weight) === top ? (asked.reserve ?? null) : null;
};
