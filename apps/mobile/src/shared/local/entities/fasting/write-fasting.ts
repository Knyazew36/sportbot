import { eq } from 'drizzle-orm';

import { fastCycleStart, fastCycleStarts, type FastingSettings, planFastSchedule } from '@sportbot/api/entities/fasting';
import { newClientId } from '@sportbot/api/entities/workout';

import type { LocalDb } from '@/shared/db';
import { fasts, profile } from '@/shared/db/schema';
import { enqueue } from '@/shared/sync/outbox';

import { profileOf } from '../workout/write-workout';
import { readFasting } from './read-fasting';

// Голодание на телефоне — те же правила, что на сервере (fasting.service.ts)

/** Поля настройки в API → колонки профиля в базе телефона */
const COLUMNS = {
  enabled: 'fastingEnabled',
  fastStart: 'fastStart',
  fastMinutes: 'fastMinutes',
  remindBefore: 'fastRemindBefore',
  remindStart: 'fastRemindStart',
  remindGoal: 'fastRemindGoal',
  streakMode: 'fastStreakMode',
  weeklyGoal: 'fastWeeklyGoal',
  disclaimerAcceptedAt: 'fastDisclaimerAcceptedAt',
} as const satisfies Record<keyof FastingSettings, keyof typeof profile.$inferSelect>;

// ── Настройки ───────────────────────────────────────────────────────────────

/** Только присланные поля; на сервер уходят именами API */
export const updateFastingSettings = (db: LocalDb, patch: Partial<FastingSettings>): void =>
  db.transaction((tx) => {
    const row = profileOf(tx);
    // null в «принято» серверу не шлём: поле только выставляется
    const payload = Object.fromEntries(Object.entries(patch).filter(([, value]) => value != null));
    if (!Object.keys(payload).length) return;
    tx.update(profile)
      .set({
        ...Object.fromEntries(Object.entries(payload).map(([field, value]) => [COLUMNS[field as keyof FastingSettings], value])),
        // Включили после времени старта — идущий цикл задним числом не начинаем: в зачёт идут отрезки,
        // целиком прожитые с включённым режимом. Так же делает сервер
        ...(patch.enabled && {
          fastAutoStartedAt: new Date(fastCycleStart(patch.fastStart ?? row.fastStart, row.timeZone, Date.now())).toISOString(),
        }),
      })
      .run();
    enqueue(tx, { type: 'fasting.settings', entity: 'SportProfile', clientId: newClientId(), payload });
  });

// ── Расписание ──────────────────────────────────────────────────────────────

/**
 * Отрезки идут по расписанию сами и без сети: начинаются в fastStart, заканчиваются в момент цели.
 * Решение за цикл одно (fastAutoStartedAt в профиле); телефон был закрыт несколько дней — пропущенные
 * циклы дописываются задним числом. Сервер делает то же по крону; запись телефона с тем же началом
 * заменяет серверную (createFromClient)
 * @returns изменилось ли что-то
 */
export const syncFastSchedule = (db: LocalDb, now = Date.now()): boolean =>
  db.transaction((tx) => {
    const row = tx.select().from(profile).get();
    if (!row?.fastingEnabled) return false;
    const data = readFasting(tx);
    if (!data) return false;
    const cycles = fastCycleStarts(
      row.fastStart,
      row.timeZone,
      row.fastAutoStartedAt ? Date.parse(row.fastAutoStartedAt) : null,
      now,
    );
    const latest = cycles[cycles.length - 1];
    if (latest !== undefined) tx.update(profile).set({ fastAutoStartedAt: new Date(latest).toISOString() }).run();
    const { close, start } = planFastSchedule(data.settings, data.fasts, cycles, now);
    const stamp = new Date(now).toISOString();
    for (const { id, endedAt } of close) {
      tx.update(fasts).set({ endedAt, updatedAt: stamp }).where(eq(fasts.clientId, id)).run();
      // Только конец: «не считать», выставленное в вебе, устаревшая правка не затрёт
      enqueue(tx, { type: 'fast.update', entity: 'Fast', clientId: id, payload: { endedAt } });
    }
    for (const { startedAt, endedAt, targetMinutes } of start) {
      const clientId = newClientId();
      tx.insert(fasts).values({ clientId, startedAt, endedAt, targetMinutes, updatedAt: stamp }).run();
      enqueue(tx, {
        type: 'fast.start',
        entity: 'Fast',
        clientId,
        payload: { startedAt, targetMinutes, ...(endedAt ? { endedAt } : {}) },
      });
    }
    return close.length + start.length > 0;
  });

// ── Записи ──────────────────────────────────────────────────────────────────

/** «Не считать» и обратно. Время отрезка не правится: оно всегда по расписанию */
export const skipFast = (db: LocalDb, clientId: string, skipped: boolean): void =>
  db.transaction((tx) => {
    if (!tx.select({ clientId: fasts.clientId }).from(fasts).where(eq(fasts.clientId, clientId)).get())
      throw new Error('Запись о голодании не найдена.');
    tx.update(fasts).set({ skipped, updatedAt: new Date().toISOString() }).where(eq(fasts.clientId, clientId)).run();
    enqueue(tx, { type: 'fast.update', entity: 'Fast', clientId, payload: { skipped } });
  });
