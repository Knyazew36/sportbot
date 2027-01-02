import type { VacuumSessionValues } from '@sportbot/api/entities/vacuum';
import { vacuumControllerList } from '@sportbot/api/generated/vacuum/vacuum';

import { queryClient } from '@/shared/api/query-client';
import { type LocalDb, useLocalDb } from '@/shared/db';

import { useLocalMutation } from '../../local-mutation';
import { LOCAL_ROOT, useLocalQuery } from '../../local-query';
import { type LocalVacuumSession, readVacuumSessions } from './read-vacuum';
import { deleteVacuumSession, saveVacuumSession } from './write-vacuum';

// Занятия вакуумом на базе телефона: пишутся и читаются без сети, на сервер уходят синком

const useDb = () => {
  const db = useLocalDb();
  return (): LocalDb => {
    if (!db) throw new Error('База на телефоне ещё открывается — повторите через секунду');
    return db;
  };
};

const VACUUM_KEY = [LOCAL_ROOT, 'db', 'vacuum'] as const;

/** После правки — сразу в кэш: страница вакуума и история не ждут перечитывания по событию базы */
const refresh = (db: LocalDb) => queryClient.setQueryData(VACUUM_KEY, readVacuumSessions(db));

/** База ещё не открыта (первый запуск до снимка) — то же с сервера. Уровню нужен весь хвост истории */
const fromServer = async (): Promise<LocalVacuumSession[]> => {
  const list = await vacuumControllerList({ limit: 1000 });
  return (list.items ?? []).map(({ clientId, id, date, startedAt, level, pose, targetHolds, targetSeconds, holds }) => ({
    clientId,
    id,
    date,
    startedAt,
    level,
    pose,
    targetHolds,
    targetSeconds,
    holds,
  }));
};

/** Занятия, свежие первыми: из них считаются уровень и статистика */
export const useVacuumSessions = () =>
  useLocalQuery({ key: ['vacuum'], read: readVacuumSessions, fallback: fromServer, instant: true });

/** Зовётся после каждого подхода с полным списком: запись идемпотентна по clientId */
export const useSaveVacuumSession = () => {
  const db = useDb();
  return useLocalMutation({
    mutationFn: async (values: VacuumSessionValues) => {
      saveVacuumSession(db(), values);
      refresh(db());
    },
    // Сохранение идёт само посреди занятия: тост после каждого подхода только мешал бы, итог виден на экране
    meta: { skipSuccessToast: true },
  });
};

/** По clientId: у записанного без сети занятия серверного id ещё нет */
export const useDeleteVacuumSession = () => {
  const db = useDb();
  return useLocalMutation({
    mutationFn: async (clientId: string) => {
      deleteVacuumSession(db(), clientId);
      refresh(db());
    },
    meta: { successMessage: 'Удалил занятие' },
  });
};
