import { createContext, type ReactNode, useContext, useEffect, useMemo } from 'react';

import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';

import { setWorkoutKeysScope } from '@/shared/lib/workout-keys';
import { applySeedCatalog } from '@/shared/sync/apply-seed';

import { type DbKey, GUEST_DB_KEY, type LocalDb, openLocalDb, purgeErasedGuestDb } from './client';
import { seedGuestProfile } from './guest-profile';
import migrations from './migrations/migrations';

const DbContext = createContext<LocalDb | null>(null);

/**
 * Локальная база пользователя — готова после миграций. Экран не ждёт её: пока страницы читают
 * через REST-хуки, сбой миграции не должен закрыть приложение, без базы работает как раньше
 */
export const DbProvider = ({ dbKey, children }: { dbKey: DbKey; children: ReactNode }) => {
  const db = useMemo(() => {
    setWorkoutKeysScope(dbKey);
    return openLocalDb(dbKey);
  }, [dbKey]);
  // Гостя стёрли — файл удаляем, когда экраны на базе уходят
  useEffect(
    () => () => {
      if (dbKey === GUEST_DB_KEY) purgeErasedGuestDb();
    },
    [dbKey],
  );
  const { success, error } = useMigrations(db, migrations);
  // Справочник из сборки — до того, как экраны получат базу: иначе первый запуск без сети видит пустые мышцы.
  // Сбой снимка базу не закрывает: справочник придёт первым синком
  const ready = useMemo(() => {
    if (!success) return false;
    try {
      applySeedCatalog(db);
    } catch (e) {
      if (__DEV__) console.warn(`[db] снимок справочника не лёг, база=${dbKey}`, e);
    }
    // Профиль обычно привозит первый pull, а у гостя сервера нет: без строки профиля не пройти даже настройку
    if (dbKey === GUEST_DB_KEY) seedGuestProfile(db);
    return true;
  }, [success, db, dbKey]);

  useEffect(() => {
    if (error && __DEV__) console.warn(`[db] миграция не применилась, база=${dbKey}`, error);
  }, [error, dbKey]);

  return <DbContext.Provider value={ready ? db : null}>{children}</DbContext.Provider>;
};

/** null — база ещё открывается или миграция упала */
export const useLocalDb = (): LocalDb | null => useContext(DbContext);
