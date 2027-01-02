import { describe, expect, it } from 'vitest';

import { VacuumPose as ServerPose } from '@/generated/prisma/client';
import {
  VACUUM_MAX_LEVEL as SERVER_MAX_LEVEL,
  vacuumPoseByLevel,
} from '@/vacuum/vacuum.constants';

import {
  VACUUM_LEVELS,
  VACUUM_MAX_LEVEL,
  VACUUM_POSES,
} from '../../../../packages/api/entities/vacuum/model/levels';
import {
  isSuccessful,
  successDays,
  suggestedLevel,
  suggestedPose,
} from '../../../../packages/api/entities/vacuum/model/progress';
import {
  bestHoldByDay,
  trainedPoses,
} from '../../../../packages/api/entities/vacuum/model/stats';
import type { VacuumPose } from '../../../../packages/api/entities/vacuum/model/types';

const session = (
  day: number,
  level = 1,
  holds?: number[],
  hour = 8,
  pose: VacuumPose = 'LYING',
) => {
  const { holds: targetHolds, seconds: targetSeconds } =
    VACUUM_LEVELS[level - 1];
  const date = `2026-12-${String(day).padStart(2, '0')}`;
  return {
    date,
    startedAt: `${date}T${String(hour).padStart(2, '0')}:00:00.000Z`,
    level,
    pose,
    targetHolds,
    targetSeconds,
    holds: holds ?? Array<number>(targetHolds).fill(targetSeconds),
  };
};
const days = (count: number, level = 1, from = 1, pose: VacuumPose = 'LYING') =>
  Array.from({ length: count }, (_, i) =>
    session(from + i, level, undefined, 8, pose),
  );

// Почти все проверки лестницы — в одной позе
const level = (sessions: ReturnType<typeof days>) =>
  suggestedLevel(sessions, 'LYING');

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
    expect(level([])).toBe(1);
  });

  it('пять успешных дней — тот же уровень, шесть — следующий', () => {
    expect(level(days(5))).toBe(1);
    expect(level(days(6))).toBe(2);
  });

  it('несколько занятий в день считаются за один день', () => {
    const twice = days(3).flatMap((s, i) => [
      s,
      session(i + 1, 1, undefined, 20),
    ]);
    expect(level(twice)).toBe(1);
  });

  it('неуспешные не считаются и уровень не понижают', () => {
    expect(level([...days(5, 3), session(6, 3, [1])])).toBe(3);
    // Неуспешное посреди хвоста серию дней не обрывает
    expect(level([...days(3, 3), session(4, 3, [1]), ...days(3, 3, 5)])).toBe(
      4,
    );
  });

  it('смена уровня начинает счёт заново', () => {
    expect(level([...days(5, 2), session(6, 3), ...days(3, 2, 7)])).toBe(2);
    expect(level([...days(6, 2), session(7, 4)])).toBe(4);
  });

  it('дни до следующего уровня считаются по хвосту этого уровня', () => {
    expect(successDays([...days(3, 2), session(4, 2, [1])], 'LYING', 2)).toBe(
      3,
    );
    expect(successDays(days(3, 2), 'LYING', 3)).toBe(0);
  });

  it('выше шестого не поднимает', () => {
    expect(level(days(10, 6))).toBe(6);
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

describe('Позы вакуума', () => {
  it('без истории в позе — первый уровень, даже если в другой ушёл дальше', () => {
    const history = days(6, 4);
    expect(suggestedLevel(history, 'LYING')).toBe(5);
    expect(suggestedLevel(history, 'STANDING')).toBe(1);
    expect(successDays(history, 'STANDING', 4)).toBe(0);
  });

  it('занятия в другой позе не сбивают уровень и счётчик дней', () => {
    const history = [
      ...days(3, 2),
      ...days(4, 5, 4, 'STANDING'),
      ...days(3, 2, 8),
      session(20, 1, [1], 8, 'ALL_FOURS'),
    ];
    expect(successDays(history, 'LYING', 2)).toBe(6);
    expect(suggestedLevel(history, 'LYING')).toBe(3);
    expect(successDays(history, 'STANDING', 5)).toBe(4);
    expect(suggestedLevel(history, 'STANDING')).toBe(5);
    expect(suggestedLevel(history, 'ALL_FOURS')).toBe(1);
  });

  it('успешные дни разных поз не складываются', () => {
    const history = [...days(3, 2), ...days(3, 2, 4, 'STANDING')];
    expect(suggestedLevel(history, 'LYING')).toBe(2);
    expect(suggestedLevel(history, 'STANDING')).toBe(2);
  });

  it('предлагается поза самого свежего занятия, без истории — лёжа', () => {
    expect(suggestedPose([])).toBe('LYING');
    // Порядок списка не важен
    expect(
      suggestedPose([
        session(5, 1, undefined, 8, 'STANDING'),
        session(2, 1, undefined, 8, 'ALL_FOURS'),
      ]),
    ).toBe('STANDING');
  });

  it('в переключателе графика только позы с занятиями, по порядку', () => {
    expect(trainedPoses([])).toEqual([]);
    expect(
      trainedPoses([...days(1, 1, 1, 'STANDING'), ...days(2, 1, 2)]),
    ).toEqual(['LYING', 'STANDING']);
  });

  it('без позы она следует из уровня, как было до выбора позы', () => {
    expect([1, 2, 3, 4, 5, 6].map(vacuumPoseByLevel)).toEqual([
      'LYING',
      'LYING',
      'ALL_FOURS',
      'ALL_FOURS',
      'STANDING',
      'STANDING',
    ]);
    expect(Object.values(ServerPose)).toEqual([...VACUUM_POSES]);
  });
});
