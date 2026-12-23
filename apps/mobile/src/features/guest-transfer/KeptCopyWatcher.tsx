import { useEffect } from 'react';

import { useLocalDb } from '@/shared/db';
import { useSyncStatus } from '@/shared/sync/sync-status';

import { settleKeptCopies } from './kept';

// Под базой аккаунта: после каждого обмена проверяет, можно ли убрать запасную копию гостевой базы
export const KeptCopyWatcher = ({ userId }: { userId: number }) => {
  const db = useLocalDb();
  const { phase } = useSyncStatus();

  useEffect(() => {
    if (db) settleKeptCopies(db, userId);
  }, [db, phase, userId]);

  return null;
};
