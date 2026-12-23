import { listKeptCopies, markKeptCopyRejected, removeKeptCopy } from '@/shared/api/model/guest-copies';
import { deleteKeptDb, type LocalDb } from '@/shared/db/client';
import { META_KEYS, readMeta } from '@/shared/db/meta';
import { pendingCount } from '@/shared/sync/outbox';
import { toast } from '@/shared/ui/kit/toast';

import { REJECTED } from './constants';

export const deleteKeptCopy = (id: string) => {
  try {
    deleteKeptDb(id);
    removeKeptCopy(id);
  } catch (error) {
    // Запись остаётся — удалим в следующий раз
    if (__DEV__) console.warn(`[transfer] копия не удалилась, id=${id}`, error);
  }
};

/**
 * Запасная копия больше не нужна, когда после переноса прошёл полный обмен (курсор pull есть только
 * после него) и очередь пуста. Был отказ — копию оставляем насовсем
 */
export const settleKeptCopies = (db: LocalDb, userId: number) => {
  const waiting = listKeptCopies().filter((copy) => copy.userId === userId && !copy.rejected);
  if (!waiting.length || !readMeta(db, META_KEYS.cursor) || pendingCount(db)) return;
  const rejected = readMeta(db, META_KEYS.transferRejected) === '1';
  for (const { id } of waiting) {
    if (!rejected) {
      deleteKeptCopy(id);
      continue;
    }
    markKeptCopyRejected(id);
    toast.error(REJECTED);
  }
};
