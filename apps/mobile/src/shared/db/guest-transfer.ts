import { count, eq, min } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';

import { newClientId } from '@sportbot/api/entities/workout';

import { pendingCount } from '@/shared/sync/outbox';

import { copyGuestDbTo, copyGuestDbToKept, type DbKey, GUEST_DB_KEY, type LocalDb, openLocalDb, readKeptDb } from './client';
import { GUEST_NAME } from './guest-profile';
import { META_KEYS, readMeta, writeMeta } from './meta';
import migrations from './migrations/migrations';
import * as t from './schema';

// Перенос гостевой базы в базу аккаунта. Экранов на этих базах может не быть, поэтому миграции — здесь

const openMigrated = async (key: DbKey): Promise<LocalDb> => {
  const db = openLocalDb(key);
  await migrate(db, migrations);
  return db;
};

// Всё, что человек завёл сам: настройки и пустой профиль записями не считаются
const RECORD_TABLES = [t.bodyWeights, t.limitations, t.pauses, t.stretchSessions, t.stretchExclusions] as const;

export type GuestData = {
  workouts: number;
  /** День первой тренировки, YYYY-MM-DD */
  since: string | null;
  programs: number;
  /** Тренировки, программы, вес, ограничения, паузы и растяжка вместе */
  records: number;
  /** Неотправленные операции: всё, что гость сделал, лежит в очереди */
  ops: number;
};

export const readGuestData = async (): Promise<GuestData> => {
  const db = await openMigrated(GUEST_DB_KEY);
  const workouts = db.select({ n: count(), since: min(t.workouts.date) }).from(t.workouts).get();
  const programs = db.select({ n: count() }).from(t.programs).get()?.n ?? 0;
  const other = RECORD_TABLES.reduce((sum, table) => sum + (db.select({ n: count() }).from(table).get()?.n ?? 0), 0);
  return {
    workouts: workouts?.n ?? 0,
    since: workouts?.since ?? null,
    programs,
    records: (workouts?.n ?? 0) + programs + other,
    ops: pendingCount(db),
  };
};

/** Есть ли в базе аккаунта на этом телефоне то, что ещё не ушло на сервер */
export const hasAccountPending = async (userId: number): Promise<boolean> =>
  pendingCount(await openMigrated(userId)) > 0;

/**
 * Гостевую базу — к виду базы аккаунта, ещё до копирования: тогда копия сразу готова, и после неё
 * нечего доделывать. Гостю эти правки не мешают, если копирование не случится.
 * Без курсоров первый синк заберёт всё заново — и справочник с черновиками аккаунта тоже.
 * Имя по умолчанию не должно ни уехать на сервер, ни показаться вместо имени аккаунта
 */
const prepareGuestDb = (db: LocalDb, accountName: string): void =>
  db.transaction((tx) => {
    for (const key of [
      META_KEYS.cursor,
      META_KEYS.catalogCursor,
      META_KEYS.catalogRefsHash,
      META_KEYS.profileHash,
      META_KEYS.syncedAt,
      META_KEYS.issues,
      META_KEYS.transferRejected,
    ])
      tx.delete(t.meta).where(eq(t.meta.key, key)).run();
    // Метка одна на всю жизнь гостевой базы: нет её в базе аккаунта — значит, не легла ни одна попытка
    if (!readMeta(tx, META_KEYS.transferId)) writeMeta(tx, META_KEYS.transferId, newClientId());

    for (const op of tx.select().from(t.outbox).where(eq(t.outbox.type, 'profile.update')).all()) {
      if (op.payload.displayName !== GUEST_NAME) continue;
      const { displayName: _, ...payload } = op.payload;
      if (Object.keys(payload).length)
        tx.update(t.outbox).set({ payload }).where(eq(t.outbox.opId, op.opId)).run();
      else tx.delete(t.outbox).where(eq(t.outbox.opId, op.opId)).run();
    }
    if (accountName) tx.update(t.profile).set({ displayName: accountName }).where(eq(t.profile.displayName, GUEST_NAME)).run();
  });

/** Лежит ли гостевая база в базе аккаунта. Бросает, если это не проверить */
export const isGuestCopied = async (userId: number): Promise<boolean> => {
  const id = readMeta(await openMigrated(GUEST_DB_KEY), META_KEYS.transferId);
  if (!id) return false;
  return readMeta(await openMigrated(userId), META_KEYS.transferId) === id;
};

/**
 * Гостевые строки и очередь становятся базой аккаунта; отдаёт метку копии. Бросает, если копия
 * не легла или это не проверить, — что из двух, скажет isGuestCopied
 */
export const moveGuestDb = async (userId: number, accountName: string): Promise<string> => {
  const guest = await openMigrated(GUEST_DB_KEY);
  // Пустой источник (файл пропал) поверх базы аккаунта не копируем
  if (!guest.select({ id: t.profile.id }).from(t.profile).get()) throw new Error('Гостевая база пуста');
  prepareGuestDb(guest, accountName);
  const id = readMeta(guest, META_KEYS.transferId)!;
  copyGuestDbTo(userId);
  // Занятую базу SQLite молча не копирует — проверяем, что метка доехала
  if (readMeta(openLocalDb(userId), META_KEYS.transferId) !== id) throw new Error('Копия базы не легла');
  return id;
};

/** Запасная копия гостевой базы перед тем, как убрать саму гостевую */
export const keepGuestCopy = (id: string): void => {
  copyGuestDbToKept(id);
  if (readKeptDb(id, (db) => readMeta(db, META_KEYS.transferId)) !== id) throw new Error('Запасная копия не легла');
};
