import { and, gte, inArray } from 'drizzle-orm';

import { activePauseOf, complexOfDay } from '@sportbot/api/lib/day';
import { addDays, localToday, weekdayOf } from '@sportbot/api/lib/time';

import type { LocalDb } from '@/shared/db';
import { pauses, planDays, programs, workouts } from '@/shared/db/schema';
import { readProfileRow } from '@/shared/local/entities/profile/read-profile';
import { complexesOf, nextComplexOf } from '@/shared/local/entities/program/read-program';

import { HORIZON_DAYS, MAX_PLANNED, PLAN_PREFIX, REPEAT_AFTER_MS } from './constants';
import { zonedDate } from './zoned-date';

export type PlannedReminder = { id: string; at: Date; title: string; body: string };

/** Название тренировки для ближайшего дня: выбранная вручную, иначе по очереди */
const complexName = (db: LocalDb, programClientId: string | null, pointer: string | null, suggested: string | null) => {
  if (!programClientId) return null;
  const program = db.select().from(programs).all().find((p) => p.clientId === programClientId);
  if (!program) return null;
  const complexes = complexesOf(db, program.clientId);
  const clientId = complexOfDay({
    suggested,
    next: nextComplexOf(complexes, pointer)?.clientId ?? null,
    allowed: complexes.map((c) => c.clientId),
  });
  return complexes.find((c) => c.clientId === clientId)?.name ?? null;
};

/**
 * Какие напоминания должны стоять сейчас — те же правила, что у крона бота (server plan/plan-cron.service.ts):
 * questionsEnabled — напоминать ли вообще, remindersEnabled — повторять ли без отметки
 */
export const readPlan = (db: LocalDb, now = new Date()): PlannedReminder[] => {
  const profile = readProfileRow(db);
  if (!profile?.onboardedAt || !profile.questionsEnabled) return [];

  const { timeZone, morningTime, eveningTime } = profile;
  const today = localToday(timeZone, now);
  const planned: PlannedReminder[] = [];
  const add = (date: string, kind: string, at: Date, title: string, body: string) => {
    if (at > now) planned.push({ id: `${PLAN_PREFIX}${date}:${kind}`, at, title, body });
  };

  // На паузе молчим; снимается она только явно, поэтому после срока — один вопрос, а не расписание
  const pause = activePauseOf(db.select().from(pauses).all(), today);
  if (pause) {
    if (pause.endDate) {
      const date = addDays(pause.endDate, 1);
      add(date, 'pause', zonedDate(date, morningTime, timeZone), 'Пауза закончилась', 'Открой приложение, чтобы вернуться к тренировкам');
    }
    return planned;
  }

  const days = new Map(
    db.select().from(planDays).where(gte(planDays.date, today)).all().map((d) => [d.date, d]),
  );
  const marked = db
    .select({ date: workouts.date, status: workouts.status })
    .from(workouts)
    .where(and(gte(workouts.date, today), inArray(workouts.status, ['IN_PROGRESS', 'FINISHED', 'AUTO_CLOSED'])))
    .all();

  // Настройку закончили сегодня после утреннего времени — утренних напоминаний на сегодня нет, как у бота
  const onboarded = new Date(profile.onboardedAt);
  const setupAfterMorning =
    localToday(timeZone, onboarded) === today && onboarded >= zonedDate(today, morningTime, timeZone);

  let first = true;
  for (let offset = 0; offset < HORIZON_DAYS && planned.length < MAX_PLANNED; offset++) {
    const date = addDays(today, offset);
    const day = days.get(date);
    if (day ? day.status !== 'PENDING' : !profile.trainingDays.includes(weekdayOf(date))) continue;
    const ofDate = marked.filter((w) => w.date === date);
    if (ofDate.some((w) => w.status !== 'IN_PROGRESS')) continue;
    const started = ofDate.length > 0;

    const morning = zonedDate(date, morningTime, timeZone);
    const evening = zonedDate(date, eveningTime, timeZone);

    if (!started && !day?.morningAnswer && !(offset === 0 && setupAfterMorning)) {
      // Очередь сдвигается после каждой тренировки, поэтому название знаем только для ближайшей
      const name = first
        ? complexName(db, profile.activeProgramClientId, profile.nextComplexClientId, day?.suggestedComplexClientId ?? null)
        : null;
      add(date, 'morning', morning, 'Сегодня тренировка', name ? `По плану «${name}»` : 'Сегодня тренировочный день');
      const repeat = new Date(morning.getTime() + REPEAT_AFTER_MS);
      if (profile.remindersEnabled && repeat < evening)
        add(date, 'repeat', repeat, 'Тренировка в плане', 'Напоминаю: сегодня тренировочный день');
    }

    if (!day?.eveningAnswer)
      add(
        date,
        'evening',
        evening,
        started ? 'Тренировка не закрыта' : 'Как прошёл день?',
        started ? 'Открой приложение и заверши её' : 'Тренировка на сегодня ещё не отмечена',
      );
    first = false;
  }
  return planned;
};
