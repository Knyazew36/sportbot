import type { Fast, Fasting, FastingSettings } from '@sportbot/api/entities/fasting';
import { fastingControllerList, fastingControllerSettings } from '@sportbot/api/generated/fasting/fasting';

import { queryClient } from '@/shared/api/query-client';
import { type LocalDb, useLocalDb } from '@/shared/db';

import { useLocalMutation } from '../../local-mutation';
import { LOCAL_ROOT, useLocalQuery } from '../../local-query';
import { readFasting } from './read-fasting';
import { deleteFast, finishFast, startFast, updateFast, updateFastingSettings } from './write-fasting';

// Голодание на базе телефона: таймер и кнопки работают без сети, на сервер правки уходят синком.
// Имена и формы хуков — как у веба (@sportbot/api/entities/fasting): экраны переносятся без правок логики

const useDb = () => {
  const db = useLocalDb();
  return (): LocalDb => {
    if (!db) throw new Error('База на телефоне ещё открывается — повторите через секунду');
    return db;
  };
};

const FASTING_KEY = [LOCAL_ROOT, 'db', 'fasting'] as const;

/** После правки — сразу в кэш: кнопка «Поел» не ждёт перечитывания по событию базы */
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
    fasts: (list.items ?? []).map((f) => ({ id: f.clientId, startedAt: f.startedAt, endedAt: f.endedAt, targetMinutes: f.targetMinutes })),
  };
};

/** Режим голодания и история: таймер, серия и график считаются из них на экране */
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

/** Начать голодание сейчас или с указанного времени (ISO), если таймер включили позже */
export const useStartFast = () => {
  const db = useDb();
  return useLocalMutation({
    mutationFn: async (startedAt?: string) => {
      startFast(db(), startedAt);
      return fastingOf(db());
    },
    meta: { successMessage: 'Голодание началось' },
  });
};

/** Закончить голодание сейчас или указанным временем (ISO) */
export const useFinishFast = () => {
  const db = useDb();
  return useLocalMutation({
    mutationFn: async ({ id, endedAt }: { id: string; endedAt?: string }) => {
      finishFast(db(), id, endedAt);
      return fastingOf(db());
    },
    meta: { successMessage: 'Голодание записал' },
  });
};

export const useUpdateFast = () => {
  const db = useDb();
  return useLocalMutation({
    mutationFn: async ({ id, ...patch }: Pick<Fast, 'id' | 'startedAt' | 'endedAt'>) => {
      updateFast(db(), id, patch);
      return fastingOf(db());
    },
    meta: { successMessage: 'Запись исправил' },
  });
};

export const useDeleteFast = () => {
  const db = useDb();
  return useLocalMutation({
    mutationFn: async (id: string) => {
      deleteFast(db(), id);
      return fastingOf(db());
    },
    meta: { successMessage: 'Запись удалил' },
  });
};
