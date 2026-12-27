import type { DayToday } from '@sportbot/api/entities/day';

import type { WeekDot } from '@/shared/ui/kit/WeekDots';

// У недели с главной свои отметки: план и отдых вместо «будущего»
export const DOT_MARK: Record<DayToday['week'][number]['mark'], WeekDot['mark']> = {
  DONE: 'done',
  MISSED: 'missed',
  PAUSED: 'paused',
  PLAN: 'plan',
  REST: 'rest',
};
