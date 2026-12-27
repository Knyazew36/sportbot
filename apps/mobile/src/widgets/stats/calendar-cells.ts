import type { DayCellMark } from '@/shared/ui/kit/day-marks';

import { type DayMark, MARK_LABEL } from './marks';

/** Отметка календаря статистики — в отметку клетки из kit */
export const CELL_MARK: Record<DayMark, DayCellMark> = {
  done: 'done',
  skip: 'missed',
  pause: 'paused',
  plan: 'plan',
  rest: 'rest',
};

export const LEGEND = (['done', 'skip', 'plan', 'pause'] as const).map((mark) => ({
  mark: CELL_MARK[mark],
  label: MARK_LABEL[mark],
}));

export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
