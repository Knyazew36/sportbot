import { drizzle, type ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { backupDatabaseSync, deleteDatabaseSync, openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import { storage } from '@/shared/lib/storage';

import * as schema from './schema';

export type LocalDb = ExpoSQLiteDatabase<typeof schema>;

/** Чья база: id аккаунта с сервера или гость — телефон без аккаунта */
export type DbKey = number | typeof GUEST_DB_KEY;

export const GUEST_DB_KEY = 'guest';

const opened = new Map<DbKey, { db: LocalDb; sqlite: SQLiteDatabase }>();

// Файл на пользователя: вход другим аккаунтом не смешивает данные, а база прошлого
// с неотправленными правками остаётся на диске до его возвращения. Гостевая — sportbot-guest.db
const fileOf = (key: DbKey) => `sportbot-${key}.db`;

/**
 * База пользователя. Открывается один раз за запуск; changeListener нужен useLiveQuery —
 * без него экраны не узнают, что pull записал новые строки
 */
export const openLocalDb = (key: DbKey): LocalDb => {
  const existing = opened.get(key);
  if (existing) return existing.db;
  if (key === GUEST_DB_KEY && !purgeErasedGuestDb()) throw new Error('Не получилось стереть старые данные');
  const sqlite = openDatabaseSync(fileOf(key), { enableChangeListener: true });
  // WAL: чтение экранов не ждёт, пока синк пишет пачку в транзакции
  sqlite.execSync('PRAGMA journal_mode = WAL;');
  const db = drizzle(sqlite, { schema });
  opened.set(key, { db, sqlite });
  return db;
};

/** Гостевая ли это база — синк решает по самой базе, а не по токену: тот может появиться раньше смены базы */
export const isGuestDb = (db: LocalDb): boolean => opened.get(GUEST_DB_KEY)?.db === db;

/** Чья это база — синк сверяет владельца с тем, чей сейчас токен */
export const dbKeyOf = (db: LocalDb): DbKey | undefined => [...opened].find(([, entry]) => entry.db === db)?.[0];

const keptFileOf = (id: string) => `sportbot-kept-${id}.db`;

// Копия средствами SQLite, а не переименованием файла: ложится одной транзакцией (убили приложение —
// в приёмнике прежнее), WAL учитывается, гостевая не меняется
const backupGuestTo = (file: string): void => {
  openLocalDb(GUEST_DB_KEY);
  const source = opened.get(GUEST_DB_KEY)!.sqlite;
  const target = openDatabaseSync(file);
  try {
    backupDatabaseSync({ sourceDatabase: source, destDatabase: target });
  } finally {
    target.closeSync();
  }
};

/** Гостевая база поверх базы аккаунта. Звать, когда на обеих базах нет экранов и синка */
export const copyGuestDbTo = (userId: number): void => {
  // Кешированное соединение аккаунта после копии открываем заново
  opened.get(userId)?.sqlite.closeSync();
  opened.delete(userId);
  backupGuestTo(fileOf(userId));
};

/** Запасная копия гостевой базы — на случай, если сервер примет из неё не всё */
export const copyGuestDbToKept = (id: string): void => backupGuestTo(keptFileOf(id));

/** Прочитать из запасной копии и сразу закрыть: никто другой её не открывает */
export const readKeptDb = <T>(id: string, read: (db: LocalDb) => T): T => {
  const sqlite = openDatabaseSync(keptFileOf(id));
  try {
    return read(drizzle(sqlite, { schema }));
  } finally {
    sqlite.closeSync();
  }
};

export const deleteKeptDb = (id: string): void => {
  // Удаление отсутствующего файла падает — открытие его создаёт
  openDatabaseSync(keptFileOf(id)).closeSync();
  deleteDatabaseSync(keptFileOf(id));
};

// Отметка переживает закрытие приложения: стёртую базу нельзя открыть снова, пока файл не удалён
const DELETE_GUEST_KEY = 'guest:delete-db';

export const markGuestDbForDeletion = (): void => {
  storage.set(DELETE_GUEST_KEY, '1');
};

/**
 * Удалить отмеченную гостевую базу. Звать, когда экраны на ней уже размонтированы.
 * false — удалить не вышло: отметка остаётся, открывать базу нельзя
 */
export const purgeErasedGuestDb = (): boolean => {
  if (!storage.getString(DELETE_GUEST_KEY)) return true;
  try {
    opened.get(GUEST_DB_KEY)?.sqlite.closeSync();
    opened.delete(GUEST_DB_KEY);
    // Удаление отсутствующего файла падает (прошлый раз не успели снять отметку) — открытие его создаёт
    openDatabaseSync(fileOf(GUEST_DB_KEY)).closeSync();
    deleteDatabaseSync(fileOf(GUEST_DB_KEY));
    storage.remove(DELETE_GUEST_KEY);
    return true;
  } catch (error) {
    if (__DEV__) console.warn('[db] гостевая база не удалилась', error);
    return false;
  }
};
