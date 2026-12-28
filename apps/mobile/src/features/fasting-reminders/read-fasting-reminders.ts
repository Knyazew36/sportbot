import { activeFast, formatFastDuration } from '@sportbot/api/entities/fasting';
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

  const { fastStart, fastMinutes, remindBefore, remindGoal } = fasting.settings;
  const planned: FastingReminder[] = [];
  const add = (key: string, at: Date, body: string) => {
    if (at > now) planned.push({ id: `${FAST_PREFIX}${key}`, at, title: FAST_TITLE, body });
  };

  const running = activeFast(fasting.fasts);
  if (running) {
    if (remindGoal)
      add(
        `goal:${running.id}`,
        new Date(Date.parse(running.startedAt) + running.targetMinutes * MINUTE_MS),
        `Цель взята: ${formatFastDuration(running.targetMinutes)} без еды. Можно есть — нажми «Закончить».`,
      );
    // Пока голодание идёт, окно еды закрыто — напоминать о его конце незачем. «Поел» меняет таблицу fasts,
    // и следующие дни встанут пересчётом
    return planned;
  }

  if (remindBefore > 0) {
    const body = `Окно еды закрывается в ${fastStart}. Дальше ${formatFastDuration(fastMinutes)} без еды.`;
    for (let offset = 0; offset < WINDOW_DAYS; offset++) {
      const date = addDays(today, offset);
      add(`window:${date}`, new Date(+zonedDate(date, fastStart, timeZone) - remindBefore * MINUTE_MS), body);
    }
  }
  return planned;
};
