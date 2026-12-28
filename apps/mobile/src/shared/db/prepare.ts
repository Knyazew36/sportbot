import { migrate } from 'drizzle-orm/expo-sqlite/migrator';

import { applySeedCatalog } from '@/shared/sync/apply-seed';

import { type DbKey, GUEST_DB_KEY, type LocalDb, openLocalDb } from './client';
import { seedGuestProfile } from './guest-profile';
import migrations from './migrations/migrations';

// По соединению, а не по ключу: стёртую и открытую заново базу готовим с нуля
const running = new WeakMap<LocalDb, Promise<void>>();
const prepared = new WeakSet<LocalDb>();

const run = async (db: LocalDb, dbKey: DbKey): Promise<void> => {
  await migrate(db, migrations);
  // Справочник из сборки — до того, как экраны получат базу: иначе первый запуск без сети видит пустые мышцы.
  // Сбой снимка базу не закрывает: справочник придёт первым синком
  try {
    applySeedCatalog(db);
  } catch (e) {
    if (__DEV__) console.warn(`[db] снимок справочника не лёг, база=${dbKey}`, e);
  }
  // Профиль обычно привозит первый pull, а у гостя сервера нет: без строки профиля не пройти даже настройку
  if (dbKey === GUEST_DB_KEY) seedGuestProfile(db);
  prepared.add(db);
};

export const isDbPrepared = (db: LocalDb): boolean => prepared.has(db);

/** Миграции и начальные данные — один раз на соединение. После сбоя следующий вызов пробует заново */
export const prepareDb = (db: LocalDb, dbKey: DbKey): Promise<void> => {
  const current = running.get(db);
  if (current) return current;
  const started = run(db, dbKey).catch((e: unknown) => {
    running.delete(db);
    throw e;
  });
  running.set(db, started);
  return started;
};

/**
 * Гостевая база заранее, пока человек читает приветствие: «Погнали» открывает настройку без загрузки.
 * Признак гостевых данных не ставим — вход в аккаунт пустую базу не заметит.
 * Сбой молчит: DbProvider попробует ещё раз сам
 */
export const prepareGuestDbAhead = async (): Promise<void> => {
  try {
    await prepareDb(openLocalDb(GUEST_DB_KEY), GUEST_DB_KEY);
  } catch (e) {
    if (__DEV__) console.warn('[db] гостевая база заранее не подготовилась', e);
  }
};
