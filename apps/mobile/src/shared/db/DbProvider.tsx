import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';

import { setWorkoutKeysScope } from '@/shared/lib/workout-keys';

import { type DbKey, GUEST_DB_KEY, type LocalDb, openLocalDb, purgeErasedGuestDb } from './client';
import { isDbPrepared, prepareDb } from './prepare';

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
  // Подготовленную заранее (приветствие) отдаём первым же рендером, без кадра загрузки
  const [ready, setReady] = useState(() => isDbPrepared(db));

  useEffect(() => {
    let active = true;
    prepareDb(db, dbKey).then(
      () => active && setReady(true),
      (error: unknown) => {
        if (__DEV__) console.warn(`[db] база не подготовилась, база=${dbKey}`, error);
      },
    );
    return () => {
      active = false;
    };
  }, [db, dbKey]);

  return <DbContext.Provider value={ready ? db : null}>{children}</DbContext.Provider>;
};

/** null — база ещё открывается или миграция упала */
export const useLocalDb = (): LocalDb | null => useContext(DbContext);
