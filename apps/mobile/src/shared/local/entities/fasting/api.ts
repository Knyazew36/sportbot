import type { Fast, Fasting, FastingSettings } from '@sportbot/api/entities/fasting';
import { fastingControllerList, fastingControllerSettings } from '@sportbot/api/generated/fasting/fasting';

import { queryClient } from '@/shared/api/query-client';
import { type LocalDb, useLocalDb } from '@/shared/db';

import { useLocalMutation } from '../../local-mutation';
import { LOCAL_ROOT, useLocalQuery } from '../../local-query';
import { readFasting } from './read-fasting';
import { skipFast, updateFastingSettings } from './write-fasting';

// Голодание на базе телефона: расписание и «не считать» работают без сети, на сервер правки уходят синком.
// Имена и формы хуков — как у веба (@sportbot/api/entities/fasting): экраны переносятся без правок логики

const useDb = () => {
  const db = useLocalDb();
  return (): LocalDb => {
    if (!db) throw new Error('База на телефоне ещё открывается — повторите через секунду');
    return db;
  };
};

const FASTING_KEY = [LOCAL_ROOT, 'db', 'fasting'] as const;

/** После правки — сразу в кэш: свитч «в зачёте» не ждёт перечитывания по событию базы */
const fastingOf = (db: LocalDb): Fasting => {
  const data = readFasting(db);
  if (!data) throw new Error('Профиль ещё не загружен');
  queryClient.setQueryData(FASTING_KEY, data);
  return data;
};

/** База ещё не открыта (первый запуск до снимка) — то же с сервера */
const fromServer = async (): Promise<Fasting> => {
  const [settings, list] = await Promise.all([fastingControllerSettings(), fastingControllerList({ limit: 1000 })]);
  return {
    settings,
    fasts: (list.items ?? []).map((f) => ({ id: f.clientId, startedAt: f.startedAt, endedAt: f.endedAt, targetMinutes: f.targetMinutes, skipped: f.skipped })),
  };
};

/** Режим голодания и история: серия и график считаются из них на экране */
export const useFasting = () => useLocalQuery({ key: ['fasting'], read: readFasting, fallback: fromServer, instant: true });

export const useUpdateFastingSettings = () => {
  const db = useDb();
  return useLocalMutation({
    mutationFn: async (patch: Partial<FastingSettings>) => {
      updateFastingSettings(db(), patch);
      return fastingOf(db());
    },
    meta: { successMessage: 'Сохранил' },
  });
};

/** «Не считать» и обратно: отрезок остаётся в истории, но в серию не идёт */
export const useSkipFast = () => {
  const db = useDb();
  return useLocalMutation({
    mutationFn: async ({ id, skipped }: Pick<Fast, 'id' | 'skipped'>) => {
      skipFast(db(), id, skipped);
      return fastingOf(db());
    },
    // Результат виден на месте: свитч, карточка и неделя меняются сразу
    meta: { skipSuccessToast: true },
  });
};
