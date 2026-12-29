import { eatingStart, formatFastDuration } from '@sportbot/api/entities/fasting';
import { activePauseOf } from '@sportbot/api/lib/day';
import { addDays, localToday } from '@sportbot/api/lib/time';

import type { LocalDb } from '@/shared/db';
import { pauses } from '@/shared/db/schema';
import { zonedDate } from '@/shared/lib/zoned-date';
import { readFasting } from '@/shared/local/entities/fasting';
import { readProfileRow } from '@/shared/local/entities/profile/read-profile';

import { FAST_PREFIX, FAST_TITLE, WINDOW_DAYS } from './constants';

export type FastingReminder = { id: string; at: Date; title: string; body: string };

const MINUTE_MS = 60_000;

/**
 * Какие напоминания должны стоять сейчас — те же правила и тексты, что у бота
 * (server fasting/fasting.service.ts, dueReminders)
 */
export const readFastingReminders = (db: LocalDb, now = new Date()): FastingReminder[] => {
  const profile = readProfileRow(db);
  const fasting = readFasting(db);
  if (!profile || !fasting?.settings.enabled) return [];

  const { timeZone } = profile;
  const today = localToday(timeZone, now);
  if (activePauseOf(db.select().from(pauses).all(), today)) return [];

  const { fastStart, fastMinutes, remindBefore, remindStart, remindGoal } = fasting.settings;
  const planned: FastingReminder[] = [];
  const add = (key: string, at: Date, body: string) => {
    if (at > now) planned.push({ id: `${FAST_PREFIX}${key}`, at, title: FAST_TITLE, body });
  };

  // Телефон мог не открываться несколько дней, и записи отрезка ещё нет — ставим по расписанию, а не по записям.
  // Со вчерашнего дня: отрезок, начавшийся вчера, заканчивается сегодня
  for (let offset = -1; offset < WINDOW_DAYS; offset++) {
    const date = addDays(today, offset);
    const startAt = +zonedDate(date, fastStart, timeZone);
    if (remindBefore > 0)
      add(
        `window:${date}`,
        new Date(startAt - remindBefore * MINUTE_MS),
        `Окно еды закрывается в ${fastStart}. Дальше ${formatFastDuration(fastMinutes)} без еды.`,
      );
    // Отрезок попросили не считать — ни о начале, ни о конце не пишем
    const skipped = fasting.fasts.some((f) => f.skipped && Math.abs(Date.parse(f.startedAt) - startAt) < MINUTE_MS);
    if (remindStart && !skipped)
      add(
        `start:${date}`,
        new Date(startAt),
        `Период без еды начался: ${formatFastDuration(fastMinutes)}. Есть снова можно с ${eatingStart(fastStart, fastMinutes)}.`,
      );
    if (remindGoal && !skipped)
      add(
        `goal:${date}`,
        new Date(startAt + fastMinutes * MINUTE_MS),
        `${formatFastDuration(fastMinutes)} без еды позади. Можно есть до ${fastStart}.`,
      );
  }
  return planned;
};
