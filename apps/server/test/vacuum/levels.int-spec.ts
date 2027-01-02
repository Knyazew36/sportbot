import { describe, expect, it } from 'vitest';

import { VACUUM_MAX_LEVEL as SERVER_MAX_LEVEL } from '@/vacuum/vacuum.constants';

import {
  VACUUM_LEVELS,
  VACUUM_MAX_LEVEL,
} from '../../../../packages/api/entities/vacuum/model/levels';
import {
  isSuccessful,
  successDays,
  suggestedLevel,
} from '../../../../packages/api/entities/vacuum/model/progress';
import { bestHoldByDay } from '../../../../packages/api/entities/vacuum/model/stats';

const session = (day: number, level = 1, holds?: number[], hour = 8) => {
  const { holds: targetHolds, seconds: targetSeconds } =
    VACUUM_LEVELS[level - 1];
  const date = `2026-12-${String(day).padStart(2, '0')}`;
  return {
    date,
    startedAt: `${date}T${String(hour).padStart(2, '0')}:00:00.000Z`,
    level,
    targetHolds,
    targetSeconds,
    holds: holds ?? Array<number>(targetHolds).fill(targetSeconds),
  };
};
const days = (count: number, level = 1, from = 1) =>
  Array.from({ length: count }, (_, i) => session(from + i, level));

describe('Уровни вакуума', () => {
  it('сервер и пакет согласны в числе уровней', () => {
    expect(SERVER_MAX_LEVEL).toBe(VACUUM_MAX_LEVEL);
  });

  it('успешно — все подходы цели и каждый не короче', () => {
    const goal = { targetHolds: 3, targetSeconds: 5 };
    expect(isSuccessful({ ...goal, holds: [5, 6, 5] })).toBe(true);
    expect(isSuccessful({ ...goal, holds: [5, 5, 5, 1] })).toBe(true);
    expect(isSuccessful({ ...goal, holds: [5, 5] })).toBe(false);
    expect(isSuccessful({ ...goal, holds: [5, 4, 5] })).toBe(false);
  });

  it('без истории — первый уровень', () => {
    expect(suggestedLevel([])).toBe(1);
  });

  it('пять успешных дней — тот же уровень, шесть — следующий', () => {
    expect(suggestedLevel(days(5))).toBe(1);
    expect(suggestedLevel(days(6))).toBe(2);
  });

  it('несколько занятий в день считаются за один день', () => {
    const twice = days(3).flatMap((s, i) => [
      s,
      session(i + 1, 1, undefined, 20),
    ]);
    expect(suggestedLevel(twice)).toBe(1);
  });

  it('неуспешные не считаются и уровень не понижают', () => {
    expect(suggestedLevel([...days(5, 3), session(6, 3, [1])])).toBe(3);
    // Неуспешное посреди хвоста серию дней не обрывает
    expect(
      suggestedLevel([...days(3, 3), session(4, 3, [1]), ...days(3, 3, 5)]),
    ).toBe(4);
  });

  it('смена уровня начинает счёт заново', () => {
    expect(
      suggestedLevel([...days(5, 2), session(6, 3), ...days(3, 2, 7)]),
    ).toBe(2);
    expect(suggestedLevel([...days(6, 2), session(7, 4)])).toBe(4);
  });

  it('дни до следующего уровня считаются по хвосту этого уровня', () => {
    expect(successDays([...days(3, 2), session(4, 2, [1])], 2)).toBe(3);
    expect(successDays(days(3, 2), 3)).toBe(0);
  });

  it('выше шестого не поднимает', () => {
    expect(suggestedLevel(days(10, 6))).toBe(6);
  });

  it('для графика — самое долгое удержание за день, от старых к новым', () => {
    expect(
      bestHoldByDay([
        session(3, 2, [10, 8]),
        session(1, 1, [4, 5]),
        session(1, 2, [7], 20),
      ]),
    ).toEqual([
      { date: '2026-12-01', seconds: 7, level: 2 },
      { date: '2026-12-03', seconds: 10, level: 2 },
    ]);
  });
});
