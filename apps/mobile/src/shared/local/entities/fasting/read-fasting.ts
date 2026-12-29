import { desc } from 'drizzle-orm';

import type { Fasting } from '@sportbot/api/entities/fasting';

import type { LocalDb } from '@/shared/db';
import { fasts, profile } from '@/shared/db/schema';

/** Режим и история — в форме веб-запроса useFasting: экраны и расчёты общие */
export const readFasting = (db: Pick<LocalDb, 'select'>): Fasting | null => {
  const row = db.select().from(profile).get();
  if (!row) return null;
  return {
    settings: {
      enabled: row.fastingEnabled,
      fastStart: row.fastStart,
      fastMinutes: row.fastMinutes,
      remindBefore: row.fastRemindBefore,
      remindStart: row.fastRemindStart,
      remindGoal: row.fastRemindGoal,
      streakMode: row.fastStreakMode,
      weeklyGoal: row.fastWeeklyGoal,
      disclaimerAcceptedAt: row.fastDisclaimerAcceptedAt,
    },
    fasts: db
      .select()
      .from(fasts)
      .orderBy(desc(fasts.startedAt))
      .all()
      .map((f) => ({ id: f.clientId, startedAt: f.startedAt, endedAt: f.endedAt, targetMinutes: f.targetMinutes, skipped: f.skipped })),
  };
};
