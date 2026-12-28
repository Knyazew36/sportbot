import { and, eq, gte, isNull, lte, ne } from 'drizzle-orm';

import { fastCycleStart, type FastingSettings, planFastAutoStart } from '@sportbot/api/entities/fasting';
import { newClientId } from '@sportbot/api/entities/workout';

import type { LocalDb } from '@/shared/db';
import { fasts, profile } from '@/shared/db/schema';
import { enqueue, type LocalTx } from '@/shared/sync/outbox';

import { profileOf } from '../workout/write-workout';
import { readFasting } from './read-fasting';

// Голодание на телефоне — проверки как на сервере (fasting.service.ts)

const HOUR_MS = 3_600_000;
const MINUTE_MS = 60_000;
/** Дольше трёх суток запись — это забытый таймер, а не голодание */
const MAX_DURATION_MS = 72 * HOUR_MS;
/** Запас на расхождение часов: начало чуть в будущем не отклоняем */
const CLOCK_SKEW_MS = 5 * 60_000;

const now = () => new Date().toISOString();

const checkRange = (startedAt: string, endedAt: string | null) => {
  const limit = Date.now() + CLOCK_SKEW_MS;
  const start = Date.parse(startedAt);
  if (start > limit) throw new Error('Начало голодания ещё не наступило.');
  if (!endedAt) return;
  const end = Date.parse(endedAt);
  if (end <= start) throw new Error('Конец должен быть позже начала.');
  if (end > limit) throw new Error('Конец голодания ещё не наступил.');
  if (end - start > MAX_DURATION_MS) throw new Error('Голодание не может быть дольше 72 часов.');
};

/** Время без еды не накладывается на другие законченные записи; встык — можно. Даты в базе — ISO, сравниваются строками */
const checkOverlap = (tx: LocalTx, startedAt: string, endedAt: string | null, exceptId?: string) => {
  // Время в форме вводят с точностью до минуты: «поел в 10:00:35, начал в 10:00» — не пересечение
  const other = tx
    .select({ clientId: fasts.clientId })
    .from(fasts)
    .where(
      and(
        exceptId ? ne(fasts.clientId, exceptId) : undefined,
        gte(fasts.endedAt, new Date(Date.parse(startedAt) + MINUTE_MS).toISOString()),
        endedAt ? lte(fasts.startedAt, new Date(Date.parse(endedAt) - MINUTE_MS).toISOString()) : undefined,
      ),
    )
    .get();
  if (other) throw new Error('Это время пересекается с другой записью о голодании.');
};

const mustFast = (tx: LocalTx, clientId: string) => {
  const row = tx.select().from(fasts).where(eq(fasts.clientId, clientId)).get();
  if (!row) throw new Error('Запись о голодании не найдена.');
  return row;
};

/** Поля настройки в API → колонки профиля в базе телефона */
const COLUMNS = {
  enabled: 'fastingEnabled',
  fastStart: 'fastStart',
  fastMinutes: 'fastMinutes',
  remindBefore: 'fastRemindBefore',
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
        // Включили после времени старта — сегодняшний цикл задним числом не начинаем: экран сам предложит
        // «Начать сейчас» или «с 20:00». Так же делает сервер
        ...(patch.enabled && {
          fastAutoStartedAt: new Date(fastCycleStart(patch.fastStart ?? row.fastStart, row.timeZone, Date.now())).toISOString(),
        }),
      })
      .run();
    enqueue(tx, { type: 'fasting.settings', entity: 'SportProfile', clientId: newClientId(), payload });
  });

// ── Автостарт ───────────────────────────────────────────────────────────────

/**
 * Голодание начинается само в fastStart — и без сети. Решение за цикл одно (fastAutoStartedAt в профиле).
 * Сервер делает то же по крону; запись телефона с тем же началом заменяет серверную (createFromClient)
 * @returns изменилось ли что-то
 */
export const autoStartFast = (db: LocalDb, now = Date.now()): boolean =>
  db.transaction((tx) => {
    const row = tx.select().from(profile).get();
    if (!row?.fastingEnabled) return false;
    const cycleStart = fastCycleStart(row.fastStart, row.timeZone, now);
    if (row.fastAutoStartedAt && Date.parse(row.fastAutoStartedAt) >= cycleStart) return false;
    tx.update(profile).set({ fastAutoStartedAt: new Date(cycleStart).toISOString() }).run();
    const data = readFasting(tx);
    if (!data) return false;
    const { close, start } = planFastAutoStart(data.settings, data.fasts, cycleStart);
    const stamp = new Date(now).toISOString();
    if (close) {
      const closing = mustFast(tx, close.id);
      tx.update(fasts).set({ endedAt: close.endedAt, updatedAt: stamp }).where(eq(fasts.clientId, close.id)).run();
      enqueue(tx, {
        type: 'fast.update',
        entity: 'Fast',
        clientId: close.id,
        payload: { startedAt: closing.startedAt, endedAt: close.endedAt },
      });
    }
    if (start) {
      const clientId = newClientId();
      tx.insert(fasts).values({ clientId, ...start, endedAt: null, updatedAt: stamp }).run();
      enqueue(tx, { type: 'fast.start', entity: 'Fast', clientId, payload: start });
    }
    return Boolean(close || start);
  });

// ── Записи ──────────────────────────────────────────────────────────────────

/** Начать голодание: цель фиксируется из настроек на момент старта */
export const startFast = (db: LocalDb, startedAt = now()): void =>
  db.transaction((tx) => {
    checkRange(startedAt, null);
    if (tx.select({ clientId: fasts.clientId }).from(fasts).where(isNull(fasts.endedAt)).get())
      throw new Error('Голодание уже идёт.');
    checkOverlap(tx, startedAt, null);
    const targetMinutes = profileOf(tx).fastMinutes;
    const clientId = newClientId();
    tx.insert(fasts).values({ clientId, startedAt, endedAt: null, targetMinutes, updatedAt: now() }).run();
    enqueue(tx, { type: 'fast.start', entity: 'Fast', clientId, payload: { startedAt, targetMinutes } });
  });

/** Исправить начало и конец; «Поел» — та же правка с концом */
export const updateFast = (db: LocalDb, clientId: string, patch: { startedAt?: string; endedAt?: string | null }): void =>
  db.transaction((tx) => {
    const row = mustFast(tx, clientId);
    const startedAt = patch.startedAt ?? row.startedAt;
    const endedAt = patch.endedAt === undefined ? row.endedAt : patch.endedAt;
    checkRange(startedAt, endedAt);
    // «Поел» (конец у идущего) не проверяем: старое пересечение не должно мешать закрыть запись
    if (startedAt !== row.startedAt || (row.endedAt !== null && endedAt !== row.endedAt))
      checkOverlap(tx, startedAt, endedAt, clientId);
    tx.update(fasts).set({ startedAt, endedAt, updatedAt: now() }).where(eq(fasts.clientId, clientId)).run();
    enqueue(tx, { type: 'fast.update', entity: 'Fast', clientId, payload: { startedAt, endedAt } });
  });

export const finishFast = (db: LocalDb, clientId: string, endedAt = now()): void => {
  if (mustFastOf(db, clientId).endedAt) throw new Error('Это голодание уже закончено.');
  updateFast(db, clientId, { endedAt });
};

export const deleteFast = (db: LocalDb, clientId: string): void =>
  db.transaction((tx) => {
    mustFast(tx, clientId);
    tx.delete(fasts).where(eq(fasts.clientId, clientId)).run();
    enqueue(tx, { type: 'fast.delete', entity: 'Fast', clientId, payload: {} });
  });

const mustFastOf = (db: LocalDb, clientId: string) => {
  const row = db.select().from(fasts).where(eq(fasts.clientId, clientId)).get();
  if (!row) throw new Error('Запись о голодании не найдена.');
  return row;
};
